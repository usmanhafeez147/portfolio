# Kubernetes 1.38 Upgrade Checklist: What to Check Before You Upgrade

Kubernetes 1.38 was released on 16 December 2026. Most releases are safe to roll through after reading the changelog for ten minutes. This one needs a little longer. It has a swap change that can quietly take memory headroom away from some Pods, two kubectl removals that break old scripts without any error message, and several notes marked "action required" that can stop a component from starting.

I run multi-tenant workloads on AWS EKS, and I first wrote this checklist from the release team's preview.

**Updated on 2 January 2027:** I went back over this list with the final [1.38 changelog](https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG/CHANGELOG-1.38.md) and the 1.38.0 source code. The biggest change in the preview did not ship: the kubelet still accepts `cgroupDriver` and still falls back to it on older container runtimes. The project now plans to remove that fallback in 1.39. Section 1 is rewritten, and section 7 is new.

## The short version

If you only have five minutes, check these four things before upgrading:

1. Any workload that relies on swap still gets swap under the new pod-level rules.
2. No component still sets a feature gate that 1.38 removed or locked.
3. Your nodes run cgroup v2.
4. Your container runtime supports the CRI `RuntimeConfig` call (containerd 2.x, or a CRI-O build that supports it). 1.38 still runs without it, but 1.39 is planned not to.

The rest of this post explains each one and gives the commands to check it.

## 1. The cgroup driver fallback has one more release

The kubelet and the container runtime must use the same cgroup driver. If the two disagree, you get strange resource accounting problems that are hard to trace. For years you kept them in sync by hand, usually with `cgroupDriver: systemd` in the kubelet config file.

Current kubelets ask the container runtime instead, through the CRI `RuntimeConfig` RPC, and use whatever driver the runtime reports. If the runtime is too old to answer that call, the kubelet falls back to the `cgroupDriver` value in its own config.

The [preview of 1.38](https://kubernetes.io/blog/2026/11/23/kubernetes-v1-38-sneak-peek/) said this fallback would be switched off and the field rejected. That was postponed before the release. In 1.38.0:

- **The `cgroupDriver` field still works.** You do not have to remove it before upgrading, and the `LegacyCgroupDriverFallback` feature gate from the preview does not exist.
- **Old runtimes still work.** The kubelet logs that the runtime should be updated, and its metric for runtimes that are losing support now names 1.39.0 as the release where the fallback is planned to go.
- **kubeadm still fills in `cgroupDriver: systemd`** when you leave it empty.

One thing applies already: if the runtime supports the call but does not answer after a few tries, the kubelet exits with an error. The runtime has to be running before the kubelet starts.

### How to check

Run this on one node from each node group or AMI you use:

```bash
# containerd 1.x does not support RuntimeConfig.
containerd --version
```

If it reports 1.x, plan the runtime upgrade now, as a separate change, so that 1.39 is not the release that forces it.

### How I plan the rollout

I do this in two steps on purpose. First I roll out new nodes with the newer runtime while the control plane is still on the current version, and let them run real traffic for a few days. Only then do I upgrade Kubernetes. If something goes wrong, I know which of the two changes caused it.

### On managed services

On EKS, GKE and AKS the runtime version comes from the node image you pick. Custom AMIs, old launch templates and self-managed node groups are where an old runtime hides. Check the version on the actual nodes, not on the documentation page for the image family.

Managed providers usually ship a new minor version some weeks after upstream. On 2 January 2027 the newest version in the [EKS version list](https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html) is 1.37, which reached EKS about five weeks after its upstream release.

## 2. cgroup v1 is still on its way out

This is not new in 1.38, but it is worth confirming at the same time. Since 1.35 the kubelet refuses to start on cgroup v1 nodes unless you set `failCgroupV1: false` in the kubelet config. That escape hatch still works in 1.38, but it is meant as a short-term fix and support for cgroup v1 is planned for removal in a future release.

Check a node like this:

```bash
stat -fc %T /sys/fs/cgroup/
```

`cgroup2fs` means you are on v2 and fine. `tmpfs` means v1. If you still have v1 nodes, they usually come from an old operating system image. Moving to a current image is the fix, and doing it now means one less emergency later.

## 3. Swap behaves differently with pod-level resources

Pod-level resources let you set CPU and memory requests and limits for the whole Pod instead of only per container. They are stable in 1.38, and they come with a swap change.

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

kuberc is the separate kubectl preferences file for aliases, default flags and a credential plugin allowlist. It is stable in 1.38 as `kubectl.config.k8s.io/v1`. In the old beta format, an allowlist entry could use `name` as an alias for `command`. The stable format drops `name`, so change it when you move your file to `v1`. The `v1alpha1` format is now deprecated.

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

If it says `ipvs`, start now: 1.40 is only two releases away. Test nftables mode on a non-production cluster first, since rules, performance and debugging tools all change.

## 7. Small changes that can stop something from starting

The final changelog opens with a list of notes marked "action required". Many are for people who write scheduler plugins. These are the ones I would check on an ordinary cluster:

- **Removed or locked feature gates.** `PodSchedulingReadiness` is gone from kube-scheduler and related components, and `SeparateTaintEvictionController` is gone from kube-controller-manager. Remove both from any `--feature-gates` setting. `DRADeviceTaints` and `DRADeviceTaintRules` are locked on, so remove any line that sets them to false.
- **Env files with a comment right after a quote.** The kubelet now rejects entries such as `KEY='value'#comment`, and the container may not start. Put a space before the `#`.
- **User namespaces.** If you use `hostUsers: false` with a custom ID range for the `kubelet` user in `/etc/subuid` and `/etc/subgid`, check that the range ends below 4294967295. The kubelet refuses to start with one that reaches it.
- **Large OIDC keys.** An external OIDC issuer that signs with an RSA key larger than 4096 bits stops authenticating.

## What you get in return

It is not all homework. Three features went stable in 1.38:

- **kuberc**, so kubectl preferences live in their own file instead of shell aliases.
- **Pod-level resources**, which make sidecar-heavy Pods much easier to size. You set one budget for the Pod and let the containers share it.
- **DRA partitionable devices**, where a driver can offer a GPU both whole and as partitions, and the scheduler only places combinations that fit. If you run inference workloads on shared GPUs, this is the one to read about.

There is also the alpha **EvictionRequest API**, which gained its controller in 1.38. It gives applications a coordinated way to prepare before a Pod is evicted, for example finishing a job or moving data during node maintenance. It still respects PodDisruptionBudgets and does not replace them. It is alpha and behind a feature gate, so it is for test clusters for now.

## My upgrade order

This is the order I will follow:

1. Read the "Urgent Upgrade Notes" in the changelog and clean up feature gates.
2. Check the runtime version and cgroup version on every node group.
3. Upgrade container runtimes and node images first, while still on the current Kubernetes version. Let them run for a few days.
4. Clean the kubectl environment variables and kuberc files out of CI and scripts.
5. Check swap settings and webhook configurations.
6. Upgrade a staging cluster to 1.38, run the full test suite and a load test, and watch node registration closely.
7. Upgrade production one node group at a time, with surge capacity so a node that fails to register does not cost you capacity.

The main lesson from this release is that a preview is not a changelog. The change I worried about most was postponed, and several that can stop a component from starting were only in the final notes. The container runtime is still worth fixing first, because 1.39 is planned to need it.
