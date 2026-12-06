# Kubernetes 1.38 Upgrade Checklist: What to Check Before You Upgrade

Kubernetes 1.38 is planned for Wednesday, 16 December 2026. Most releases are safe to roll through after reading the changelog for ten minutes. This one is different. It has a kubelet change that can stop a node from joining the cluster at all, a swap change that can quietly take memory headroom away from some Pods, and two kubectl removals that will break old scripts without any error message.

I run multi-tenant workloads on AWS EKS, so I went through the release team's preview and turned it into the checklist I will follow on my own clusters. Everything below is based on the pre-release information, so confirm it against the final release notes on release day.

## The short version

If you only have five minutes, check these four things on every node group before upgrading:

1. Your container runtime supports the CRI `RuntimeConfig` call (containerd 2.x, or a CRI-O build that supports it).
2. No kubelet config file still sets `cgroupDriver`.
3. Your nodes run cgroup v2.
4. Any workload that relies on swap still gets swap under the new pod-level rules.

The rest of this post explains each one and gives the commands to check it.

## 1. The kubelet now asks the runtime for the cgroup driver

This is the change that can take nodes down.

Until now you told the kubelet which cgroup driver to use, usually with `cgroupDriver: systemd` in the kubelet config file, and you had to keep that in sync with the setting in containerd or CRI-O. If the two disagreed, you got strange resource accounting problems that were hard to trace.

In 1.38 the kubelet stops trusting its own config for this. It asks the container runtime through the CRI `RuntimeConfig` RPC and uses whatever driver the runtime reports. That removes the mismatch problem for good, but it brings two new rules:

- **The runtime must be running before the kubelet starts.** If the kubelet cannot get the driver after retrying, it exits before the node registers. You will see a node stuck in `NotReady` or missing from `kubectl get nodes` entirely.
- **The `cgroupDriver` field is deprecated and rejected by default.** If your kubelet config still has it, the kubelet refuses the config unless you turn on the temporary `LegacyCgroupDriverFallback` feature gate.

kubeadm users get a related change: kubeadm no longer fills in `cgroupDriver: systemd` for you, and its preflight checks fail if the runtime does not support the RPC.

### How to check

Run these on one node from each node group or AMI you use:

```bash
# Runtime version. containerd 1.7 and older do not support RuntimeConfig.
containerd --version

# Is the old field still in the kubelet config?
grep -n cgroupDriver /var/lib/kubelet/config.yaml
```

If containerd reports 1.x, upgrade the runtime first, in a separate change, before you touch the Kubernetes version. If the `grep` finds a `cgroupDriver` line, remove it once the runtime is on a supported version.

### How I plan the rollout

I do this in two steps on purpose. First I roll out new nodes with the newer runtime while the control plane is still on the current version, and let them run real traffic for a few days. Only then do I upgrade Kubernetes. If something goes wrong, I know which of the two changes caused it.

The `LegacyCgroupDriverFallback` gate exists to buy time. I would only use it on a node group I cannot fix before the upgrade window, and I would put a date on removing it, because a gate named "legacy fallback" will not survive many more releases.

### On managed services

On EKS, GKE and AKS you do not edit the kubelet config by hand, but the runtime version still comes from the node image you pick. Custom AMIs, old launch templates and self-managed node groups are where this will bite. Check the runtime version on the actual nodes, not on the documentation page for the image family. Managed providers also usually ship a new minor version some weeks after upstream, so you have some time, but not a reason to skip the check.

## 2. cgroup v1 is still on its way out

This is not new in 1.38, but it is worth confirming at the same time. Since 1.35 the kubelet refuses to start on cgroup v1 nodes unless you set `failCgroupV1: false` in the kubelet config. That escape hatch still works in 1.38, but it is meant as a short-term fix and support for cgroup v1 is planned for removal in a future release.

Check a node like this:

```bash
stat -fc %T /sys/fs/cgroup/
```

`cgroup2fs` means you are on v2 and fine. `tmpfs` means v1. If you still have v1 nodes, they usually come from an old operating system image. Moving to a current image is the fix, and doing it now means one less emergency later.

## 3. Swap behaves differently with pod-level resources

Pod-level resources let you set CPU and memory requests and limits for the whole Pod instead of only per container. They are expected to go stable in 1.38, and they come with a swap change.

This only affects Linux nodes on cgroup v2 with `swapBehavior: LimitedSwap`. On those nodes, the kubelet now works out a Pod's swap limit from its pod-level memory settings. The important case: if a Pod's pod-level memory request equals its memory limit, that Pod gets no swap at all, for the Pod and every container in it, even if one container's own request is lower than its limit.

Most clusters do not use swap, so check first:

```bash
grep -A1 memorySwap /var/lib/kubelet/config.yaml
```

If you see `LimitedSwap`, list the workloads that use pod-level resources and look at their memory request and limit. A workload that used to survive memory spikes by swapping can start getting OOM-killed after the upgrade. Test those Pods on an upgraded node before rolling out.

## 4. kubectl removals that break scripts quietly

These do not affect the cluster, but they affect CI pipelines and the shell scripts people have on their laptops.

### WebSocket opt-out variables are gone

kubectl has used WebSockets instead of SPDY for `exec`, `attach` and `cp` since 1.30, and for `port-forward` since 1.31. Two environment variables let you switch that off: `KUBECTL_REMOTE_COMMAND_WEBSOCKETS` and `KUBECTL_PORT_FORWARD_WEBSOCKETS`. In 1.38 they are removed. kubectl will always try WebSockets first and fall back to SPDY if needed.

Nothing errors if the variables are still set. They are just ignored. That is the dangerous part: if someone set them to work around a proxy or load balancer that breaks WebSockets, that workaround silently stops working.

```bash
grep -rn "KUBECTL_REMOTE_COMMAND_WEBSOCKETS\|KUBECTL_PORT_FORWARD_WEBSOCKETS" \
  .github/ .gitlab-ci.yml scripts/ ~/.bashrc ~/.zshrc 2>/dev/null
```

If you find them, find out why they were added. If the answer is a proxy, fix the proxy so it passes WebSocket upgrades.

### kuberc `name` must become `command`

kuberc is the separate kubectl preferences file for aliases, default flags and a credential plugin allowlist. It is expected to go stable in 1.38 as `kubectl.config.k8s.io/v1`. In the old beta format, an allowlist entry could use `name` as an alias for `command`. The stable format drops `name`.

```yaml
# Before (v1beta1)
credentialPluginAllowlist:
  - name: aws

# After
credentialPluginAllowlist:
  - command: aws
```

If you have never created a kuberc file, there is nothing to do.

## 5. Admission webhooks and auth review requests

Since 1.37 the `ExcludeAdmissionWebhookVirtualResources` feature gate is on by default. Validating and mutating webhooks no longer receive requests for `TokenReview`, `SelfSubjectReview`, `SubjectAccessReview`, `SelfSubjectAccessReview`, `LocalSubjectAccessReview` and `SelfSubjectRulesReview`.

If you upgraded to 1.37 already, you have this behavior. If you are jumping from an older version, check whether any webhook was written to watch these resources, for example a custom audit or policy webhook. Creating or updating a webhook that names them returns a deprecation warning, and the API server logs affected configurations at startup, so the API server logs are the quickest place to look. You can still turn the gate off, but it is planned to be locked on when it goes stable.

## 6. Start planning for the end of IPVS

This is not a 1.38 change, but the same release cycle announced it. kube-proxy's IPVS mode was deprecated in 1.35 and is planned for removal in 1.40. The recommended replacement is nftables mode, which needs Kubernetes 1.36 or later and Linux kernel 5.13 or later.

Check which mode you run:

```bash
kubectl -n kube-system get configmap kube-proxy -o yaml | grep 'mode:'
```

If it says `ipvs`, you have about a year. Test nftables mode on a non-production cluster first, since rules, performance and debugging tools all change.

## What you get in return

It is not all homework. Three features are expected to go stable in 1.38:

- **kuberc**, so kubectl preferences live in their own file instead of shell aliases.
- **Pod-level resources**, which make sidecar-heavy Pods much easier to size. You set one budget for the Pod and let the containers share it.
- **DRA partitionable devices**, where a driver can offer a GPU both whole and as partitions, and the scheduler only places combinations that fit. If you run inference workloads on shared GPUs, this is the one to read about.

There is also a new alpha **EvictionRequest API**. It gives applications a coordinated way to prepare before a Pod is evicted, for example finishing a job or moving data during node maintenance. It still respects PodDisruptionBudgets and does not replace them. It is alpha and behind a feature gate, so it is for test clusters for now.

## My upgrade order

This is the order I will follow:

1. Read the final 1.38 release notes on release day and compare them with this list.
2. Check runtime versions, `cgroupDriver` lines and cgroup version on every node group.
3. Upgrade container runtimes and node images first, while still on the current Kubernetes version. Let them run for a few days.
4. Clean the kubectl environment variables and kuberc files out of CI and scripts.
5. Check swap settings and webhook configurations.
6. Upgrade a staging cluster to 1.38, run the full test suite and a load test, and watch node registration closely.
7. Upgrade production one node group at a time, with surge capacity so a node that fails to register does not cost you capacity.

The main lesson from this release is that the risky part happens below Kubernetes, in the runtime and the node image. Fix that layer first and the version bump itself becomes the boring step it should be.
