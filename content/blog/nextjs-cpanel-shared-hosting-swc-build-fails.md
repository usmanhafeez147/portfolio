# Deploying Next.js on cPanel Shared Hosting When the SWC Build Fails

Not every Next.js app gets a Vercel account or a Kubernetes cluster. Plenty of company sites and client projects live on the cPanel shared hosting the business already pays for. That works, but the first build usually fails with an error that has nothing to do with your code.

This is the playbook I used to ship a Next.js 16 App Router site to Namecheap shared hosting running CloudLinux, Phusion Passenger and Node 22. It covers why the build fails, how to make it succeed inside tight resource limits, and how to deploy without taking the site down.

## The error

The first `next build` on the server looks something like this:

```text
⚠ Attempted to load @next/swc-linux-x64-gnu, but an error occurred:
  /lib64/libc.so.6: version `GLIBC_2.xx' not found
⨯ Failed to load SWC binary for linux/x64
```

You will find the same message across [hundreds of comments in the Next.js feedback thread](https://github.com/vercel/next.js/discussions/30468) and in [hosting forums](https://talk.plesk.com/threads/next-js-build-issue.364443). The cause is almost always the same: the server's C library is older than the one the compiler binary was built against.

The tempting fixes do not work on shared hosting. You cannot upgrade glibc without root. Adding a `.babelrc`, as the [old SWC error page](https://nextjs.org/docs/messages/failed-loading-swc) suggests, switches compilation to Babel: Next.js with webpack [disables SWC when a Babel configuration file is present](https://unpkg.com/next@16.3.8/dist/docs/01-app/03-api-reference/08-turbopack.md), and you lose SWC-only features such as `next/font`. The better fix is to understand what Next.js does next and work with it.

## Root cause: native binaries, glibc and the WASM fallback

Next.js compiles your TypeScript and JSX with SWC, a Rust compiler shipped as a platform-specific native module. On Linux that module is `@next/swc-linux-x64-gnu`, a `.node` file linked against glibc. When the server's glibc is older than the version the binary expects, Node cannot load it, and you get the error above.

Shared hosts often run older enterprise distributions for stability, so the mismatch is common. A [Plesk forum report](https://talk.plesk.com/threads/next-js-build-issue.364443) shows exactly this error on CentOS 7.9.

Next.js has a safety net for this. When the native bindings fail to load on a supported platform, it [falls back to a WebAssembly build of SWC](https://www.github.com/vercel/next.js/commit/5fb2656225b2308e66d3bf4aefd5baa5fff2c228), `@next/swc-wasm-nodejs`. WASM runs inside Node, so it does not care which glibc the server has. You will see a warning, and then the build continues.

The catch is that the WASM compiler is slower and hungrier than the native one, and shared hosting is the environment least able to absorb that. So the real problem you need to solve is not the glibc error. It is making a WASM-powered build finish inside your account's resource limits.

One more detail matters for Next.js 16, where [Turbopack is the default for both next dev and next build](https://nextjs.org/docs/pages/guides/upgrading/version-16). The Next.js docs state that WASM bindings support compilation and minification but [do not support Turbopack](https://nextjs.org/docs/app/api-reference/turbopack). On a server that falls back to WASM, build with `next build --webpack`.

### Know your limits before you start

Most cPanel hosts run CloudLinux, which puts each account in a Lightweight Virtual Environment (LVE). The LVE caps [CPU, physical memory, I/O, process count and entry processes](https://docs.cloudlinux.com/cloudlinuxos/limits/) for your whole account.

The memory cap is the one that kills builds. When an account goes over its physical memory limit, CloudLinux first reclaims disk cache, then [kills processes inside the LVE](https://docs.cloudlinux.com/cloudlinuxos/limits/), which usually surfaces as 500 or 503 errors. CloudLinux's recommended starting point for a typical account is [512 MB of physical memory and 100 processes](https://cloudlinux.zendesk.com/hc/en-us/articles/9299899421084-LVE-limits-default-values-and-recommended-values). Your host may give you more, but it is rarely generous.

You can see your real limits in cPanel under Resource Usage. Namecheap documents its abbreviations (pMEM, EP, nPROC, IO) and the fault counters in [its LVE guide](https://www.namecheap.com/support/knowledgebase/article.aspx/1127/103/a-handy-guide-to-resource-limits-or-what-is-lve). A build killed for memory shows up there as a memory fault, and in your terminal as exit code 137.

## The fix: a build that fits the box

My first build on the server did get past the glibc error. Then it died with exit code 137. The process list showed why: Next.js had started close to twenty parallel workers, one per CPU core it could see, and each was loading the WASM compiler into its own memory.

The server has many cores. Your account does not. Next.js sizes its worker pool from the machine's core count, not your LVE share. That behaviour is controlled by `experimental.cpus`, which sets the number of workers in its [jest-worker pool and the build's parallelism](https://github.com/vercel/next.js/issues/27000). Forcing a single worker and disabling worker threads [runs the build in one thread](https://docs.uniform.dev/sitecore/deploy/how-tos/how-to-control-nextjs-threads).

```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Shared hosting: one worker, no worker threads.
    // The default sizes the pool from the server's cores, not our account's.
    cpus: 1,
    workerThreads: false,
  },
};

export default nextConfig;
```

Then give Node a heap ceiling that sits below your account's memory limit, so V8 collects garbage before CloudLinux steps in:

```bash
NEXT_TELEMETRY_DISABLED=1 \
NODE_OPTIONS=--max-old-space-size=1536 \
npx next build --webpack
```

Set the heap size from your own limit. Leave a few hundred megabytes of headroom for the WASM module and the rest of the process.

With those two changes, the build that had been killed completed reliably. It is slower, because one worker does all the work, but a slow build that finishes beats a fast one that never does.

### Other memory levers

If you still run out, the official [memory usage guide](https://nextjs.org/docs/app/guides/memory-usage) lists more options. These are the ones that help most on shared hosting:

- `experimental.webpackMemoryOptimizations: true`, available from v15, which reduces peak memory for a small cost in build time.
- `productionBrowserSourceMaps: false` and `experimental.serverSourceMaps: false`, since source maps cost memory to generate.
- `next build --experimental-debug-memory-usage` to see where memory actually goes before you start guessing.

The guide also lets you skip type checking during builds. Do that only if type checking runs somewhere else, such as CI, because otherwise you will ship type errors.

## Running it under Passenger

cPanel does not run Node.js directly. It uses [Phusion Passenger, an application server between the web server and your app](https://www.namesilo.com/blog/en/websites-hosting/how-to-deploy-a-nextjs-application-on-cpanel-hosting), managed through the Setup Node.js App screen. Passenger starts your process, routes requests to it and restarts it when needed.

Passenger wants a single startup file, so `next start` is replaced with a small custom server. [Namecheap's own guide](https://www.namecheap.com/support/knowledgebase/article.aspx/10686/29/how-to-deploy-reactjs-vitejs-react-native-and-nextjs-applications-in-cpanel/) takes the same approach.

```js
// server.js
const { createServer } = require("http");
const next = require("next");

const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();
const port = process.env.PORT || 3000;

app.prepare().then(() => {
  createServer((req, res) => handle(req, res)).listen(port);
});
```

In Setup Node.js App, set the application root to your project folder, the startup file to `server.js`, the mode to production, and a Node version that matches your Next.js release. Always read the port from `process.env.PORT`, because Passenger assigns it. Hosts that use CloudLinux's selector explicitly [warn against hardcoding the port](https://my.ultrawebhosting.com/knowledgebase/487/Getting-Started-with-NodeJS.html).

The selector creates a virtual environment for your Node version. Activate it before running npm or the build over SSH, using the command cPanel shows on the app's page:

```bash
source ~/nodevenv/your-app/22/bin/activate && cd ~/your-app
```

### Restarts and other surprises

Passenger keeps your process alive between requests, so a new build is not live until the app restarts. You can click Restart in cPanel, or touch the restart file. cPanel's support article describes creating [restart.txt inside the tmp folder of the application root](https://support.cpanel.net/hc/en-us/articles/1500002443862-How-to-restart-an-application-that-s-using-cPanel-s-Application-Manager):

```bash
mkdir -p tmp && touch tmp/restart.txt
```

Passenger [checks the file's timestamp](https://www.phusionpassenger.com/library/admin/nginx/restart_app.html), not its contents. Since version 5 it can take [up to about 10 seconds](https://groups.google.com/g/phusion-passenger/c/rnFkF56M1hI) to notice the change. Do not panic when the old page is still served for a few seconds.

Two more things cost me time. First, a shell script committed from Windows with CRLF line endings fails on the server with confusing errors, so strip them with `sed -i 's/\r$//' deploy.sh` or set `.gitattributes`. Second, if you put Cloudflare in front of the site, purge or bypass its cache when you verify a deploy, or you will be looking at yesterday's HTML.

## Deploying without downtime

Building in place has a nasty failure mode. `next build` rewrites the `.next` folder that the live server is reading. If the build fails halfway, the site is left with a broken build and starts returning 503.

I learned this the hard way. Two builds overlapped, one of them on a half-written source file, and the site went down until I rebuilt from a clean copy. The fix was a small rebuild script with three rules: only one build at a time, keep a backup of the last good build, and restore it automatically on failure.

```bash
#!/usr/bin/env bash
# rebuild.sh: safe in-place rebuild for Passenger
set -u
source ~/nodevenv/your-app/22/bin/activate
cd ~/your-app

# 1. Never run two builds at once
if pgrep -u "$USER" -f "next build" >/dev/null; then
  echo "build already running"; exit 1
fi

# 2. Keep the last good build
rm -rf .next.bak && cp -a .next .next.bak

# 3. Build, and roll back on failure
if NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=1536 \
   npx next build --webpack > ~/build.log 2>&1; then
  echo "build ok"
else
  echo "build failed, restoring previous build"
  rm -rf .next && mv .next.bak .next
fi

mkdir -p tmp && touch tmp/restart.txt
```

Run it in the background so a dropped SSH session cannot kill it halfway: `nohup bash ~/rebuild.sh > /dev/null 2>&1 &`. Then follow the log. If workers survive a killed build, find them with `ps` and stop them before you try again, because they keep eating your memory allowance.

### Better: do not build on the server at all

The most robust option is to build somewhere with proper resources, such as your laptop or a CI runner, and ship only the output. Next.js supports this with standalone output. Setting `output: "standalone"` produces a [folder that can be deployed on its own without installing node_modules](https://nextjs.org/docs/pages/api-reference/next-config-js/output), plus a minimal `server.js` you can point Passenger at.

Two cautions apply. The standalone folder [does not copy public or .next/static by default](https://nextjs.org/docs/app/api-reference/config/next-config-js/output), so copy them in yourself. And the build machine must produce binaries compatible with the server, which matters for native dependencies like `sharp`. Build on Linux x64, ideally in a container with an older glibc, and you avoid both the original error and the memory limits entirely.

Which approach should you use? If you deploy rarely and the site is small, building on the server with the settings above is fine. If you deploy often, or the build takes more than a few minutes, move it to CI and upload the standalone output.

## Summary

The SWC error on shared hosting is a symptom, not the disease. The real constraint is that you are compiling a modern framework inside an account built for PHP sites.

1. Let Next.js fall back to WASM SWC, and on Next.js 16 build with `--webpack`.
2. Set `experimental.cpus: 1` and `workerThreads: false`, so the build stops sizing itself from cores your account cannot use.
3. Cap the Node heap below your LVE memory limit with `--max-old-space-size`.
4. Run the app through Passenger with a custom `server.js` that reads `process.env.PORT`.
5. Rebuild with a lock, a backup and an automatic rollback, then touch `tmp/restart.txt`.
6. When deploys become frequent, build in CI with `output: "standalone"` and upload only the result.

With that in place, a Next.js site on shared hosting can score well on Core Web Vitals and stay up through deploys. The site this playbook came from scores in the 90s on PageSpeed Insights for both mobile and desktop.

## Sources

- [Next.js: SWC failed to load](https://nextjs.org/docs/messages/failed-loading-swc)
- [Next.js: Failed to load SWC feedback thread](https://github.com/vercel/next.js/discussions/30468)
- [Next.js: load WASM fallback if native bindings fail](https://www.github.com/vercel/next.js/commit/5fb2656225b2308e66d3bf4aefd5baa5fff2c228)
- [Next.js: Turbopack (supported platforms)](https://nextjs.org/docs/app/api-reference/turbopack)
- [Next.js: Upgrading to version 16](https://nextjs.org/docs/pages/guides/upgrading/version-16)
- [Next.js: How to optimize memory usage](https://nextjs.org/docs/app/guides/memory-usage)
- [Next.js: output (standalone)](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
- [Next.js issue 27000: experimental.cpus and build workers](https://github.com/vercel/next.js/issues/27000)
- [CloudLinux: LVE limits](https://docs.cloudlinux.com/cloudlinuxos/limits/)
- [CloudLinux: LVE default and recommended values](https://cloudlinux.zendesk.com/hc/en-us/articles/9299899421084-LVE-limits-default-values-and-recommended-values)
- [Namecheap: Deploying Next.js in cPanel](https://www.namecheap.com/support/knowledgebase/article.aspx/10686/29/how-to-deploy-reactjs-vitejs-react-native-and-nextjs-applications-in-cpanel/)
- [Namecheap: A handy guide to resource limits](https://www.namecheap.com/support/knowledgebase/article.aspx/1127/103/a-handy-guide-to-resource-limits-or-what-is-lve)
- [cPanel: Restarting an Application Manager app](https://support.cpanel.net/hc/en-us/articles/1500002443862-How-to-restart-an-application-that-s-using-cPanel-s-Application-Manager)
- [Phusion Passenger: Restarting applications](https://www.phusionpassenger.com/library/admin/nginx/restart_app.html)
