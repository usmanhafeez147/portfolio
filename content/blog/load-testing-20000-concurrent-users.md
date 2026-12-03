# Load Testing to 20,000 Concurrent Users: What Actually Matters

"Can it handle 20,000 concurrent users?" is one of the most common questions in performance work, and one of the least precise. Twenty thousand people reading an article generate a very different load from twenty thousand people hammering a checkout API.

I ran load tests on cba.com.pk that pushed the system to between 15,000 and 25,000 concurrent users, at roughly 4,000 to 7,000 requests per second. This article is what that work taught me about designing a test that produces numbers you can trust, and about where systems actually break at that scale. The examples use k6, but the principles apply to any tool.

## Concurrency is not throughput

The first job is to translate "users" into a load profile your servers actually experience. Your server never sees users. It sees requests arriving at some rate and taking some time to complete.

A concurrent user spends most of their time not sending requests. They read, scroll, type and decide. Only a fraction of those 20,000 people are waiting on your server at any given moment. Design the test around the request rate and the user journey, and treat the user count as a derived number rather than the goal.

## Modelling the workload

### Little's Law turns users into requests

The bridge between users and requests is Little's Law. For an interactive system with think time, it is usually written as the [interactive response time law](https://techbeacon.com/app-dev-testing/are-you-using-queuing-theory-accelerate-performance-test-analysis?amp):

```text
N = X × (R + Z)
```

Here N is the number of concurrent users, X is throughput in requests per second, R is response time and Z is think time, the pause between a response and the user's next action.

Rearranged, it tells you the throughput a given population produces: X = N / (R + Z). Take 20,000 users with an average response time of 0.5 seconds and 3.5 seconds of think time between requests. That population generates 20,000 / 4 = 5,000 requests per second, which sits right inside the range I measured on cba.com.pk.

The same arithmetic works backwards as a sanity check. If someone claims 20,000 concurrent users but your logs show 500 requests per second, either think time is far longer than assumed or the user count is wrong. Get the real think time from analytics or access logs, not from a guess.

### Open and closed models

The second decision is how the load generator schedules work, and it matters more than most people realise.

In a **closed model**, a fixed number of virtual users loops: send a request, wait for the response, think, repeat. As k6's documentation explains, when the system under test slows down, a closed test [waits, so iteration durations grow and the arrival rate of new iterations tapers off](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/). Your test quietly reduces the load at exactly the moment the system is struggling.

In an **open model**, requests arrive at a target rate regardless of how fast the system responds, which is how real internet traffic behaves. Thousands of independent visitors do not wait for each other. In k6 the open model is implemented by the [arrival-rate executors](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/).

Use a closed model to explore how many users a system supports with a fixed population, such as an internal tool. Use an open model to answer "what happens at 5,000 requests per second", which is almost always the question for a public site.

## Coordinated omission and the limits of your load generator

### The measurement bug that hides your worst latency

The closed-model problem has a name. When the generator waits for slow responses before sending the next request, it never measures the requests that would have been sent during the stall. k6's docs describe this coupling between response time and test throughput as [what testing literature calls coordinated omission](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/).

The effect is that your p99 looks better than reality, because the generator politely stopped asking while the server was slow. Real users do not stop arriving. The fix is to [use an open model, which decouples the start of new iterations from iteration duration](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/).

```js
// k6: open model at a fixed arrival rate
export const options = {
  scenarios: {
    browse: {
      executor: "ramping-arrival-rate",
      startRate: 500,
      timeUnit: "1s",
      preAllocatedVUs: 2000,
      maxVUs: 25000,
      stages: [
        { target: 2000, duration: "5m" },
        { target: 5000, duration: "10m" },
        { target: 7000, duration: "10m" },
        { target: 0, duration: "3m" },
      ],
    },
  },
};
```

Watch k6's `dropped_iterations` metric. If it rises, the generator ran out of VUs to start iterations on schedule, and you were not actually delivering the rate you configured.

### Make sure the generator is not the bottleneck

At this scale, the load generator fails before the system does more often than people expect. k6's guide says a single instance [can often drive 30,000 to 40,000 VUs and upwards of 300,000 requests per second](https://k6.io/docs/testing-guides/running-large-tests), but only on a well-sized, tuned machine. Simple scripts use about [1 to 5 MB per VU](https://k6.io/docs/testing-guides/running-large-tests), so 20,000 VUs can need tens of gigabytes of RAM.

Check these before you trust a single result:

- **Open files.** Each connection is a file descriptor. The usual symptom is a [Too Many Open Files error](https://grafana.com/docs/k6/latest/set-up/fine-tune-os/). Raise `ulimit -n` well above your VU count.
- **Ephemeral ports.** Every outgoing TCP connection to one destination consumes a local port, and the [default Linux range is only about 28,000 ports](https://yuechen-tech-notes.pages.dev/testing/load-testing/k6/k6-os-tuning). Widen `net.ipv4.ip_local_port_range` and enable `tcp_tw_reuse`.
- **CPU headroom.** k6 recommends [keeping at least 20% of CPU idle](https://grafana.com/docs/k6/next/testing-guides/running-large-tests/) on the generator. A saturated generator adds its own latency to every measurement.
- **Network bandwidth.** Many cloud instances have [1 Gbit/s links that may limit the load](https://grafana.com/docs/k6/next/testing-guides/running-large-tests/) you can generate.
- **Response bodies.** Set `discardResponseBodies` unless your checks need them. It saves a lot of memory.

When one machine is not enough, run several generators in different regions and aggregate the results. That also prevents a single network path from becoming the thing you are really testing.

## Running the test

### Script real journeys, not one URL

A test that hits the homepage 7,000 times a second mostly measures your CDN. Build the script from real traffic: the mix of pages and API calls in your access logs, weighted by frequency, with realistic think time between steps. Include the expensive paths, such as search, login, cart and checkout, at their real proportions.

Use distinct test accounts and varied data. If every virtual user searches for the same product, the database cache answers everything and you learn nothing about cold queries.

### Ramp, hold, then push

Run three shapes, in this order:

1. **Baseline.** A low, steady rate to confirm the script works and to record healthy latency.
2. **Load.** Ramp to the expected peak and hold it for at least 15 to 30 minutes. Many problems, such as connection pool exhaustion, memory leaks and queue backlog, only appear after the system has been at load for a while.
3. **Stress.** Keep ramping past the expected peak until something breaks, so you know where the cliff is and what fails first.

Always test against an environment that matches production, including its CDN, WAF and rate limits. Tell your hosting provider and any third-party APIs before you start, and never point a test at a payment gateway's live endpoint.

### Measure percentiles, not averages

Averages hide the users who are suffering. Latency distributions are right-skewed, and one worked example from ClickHouse shows a [mean of 80 ms alongside a p99 of 2.4 seconds](https://clickhouse.com/resources/engineering/percentiles-vs-averages). Google learned the same lesson and moved to measuring latency at the [95th and 99th percentiles](https://cacmb4.acm.org/magazines/2019/4/235621-metrics-that-matter) rather than the median.

Encode your pass criteria as thresholds so the test fails automatically:

```js
export const options = {
  thresholds: {
    http_req_failed: ["rate<0.01"],           // under 1% errors
    http_req_duration: ["p(95)<800", "p(99)<2000"],
    "http_req_duration{name:checkout}": ["p(95)<1200"],
  },
};
```

The targets above are examples. Derive yours from what your users and business need, and set a stricter one for critical journeys.

On the server side, watch the same window in your monitoring: CPU, memory, database connections and slow queries, cache hit rate, queue depth and error logs. A load test without server metrics tells you that something broke, but not what.

## Where systems break, and what to tune

At tens of thousands of users, systems rarely fail because the application servers run out of CPU. They fail at a shared, limited resource that everything queues behind. The usual suspects tend to appear in roughly this order.

### 1. The database connection pool

Every app instance holds a pool, and the database has a hard connection limit. Scale out the web tier without checking the arithmetic and you exceed it, so requests queue for a connection and latency climbs while the database itself looks idle. Size pools so that instances times pool size stays below the database's limit, and put a pooler such as ProxySQL or PgBouncer in front when instance counts grow.

### 2. Slow queries that were fine at low load

A query that takes 40 ms with ten users can take seconds with thousands, because it holds locks and connections longer and everything stacks up behind it. Turn on the slow query log during the test. The fixes are usually unglamorous: a missing index, an N+1 pattern in an ORM, or a report query that belongs on a read replica.

### 3. Cache behaviour under load

Caching in Redis, Varnish or a CDN is what makes 5,000 requests per second affordable, so test it honestly. Watch the hit rate during the run, and look for cache stampedes, where a popular key expires and hundreds of requests rebuild it at once. Request coalescing, stale-while-revalidate and jittered TTLs prevent that.

### 4. Web server and kernel limits

Nginx and the OS have their own ceilings: `worker_connections`, the open file limit for the worker processes, the listen backlog (`somaxconn`) and keepalive settings between the proxy and the upstream app. Without upstream keepalive, the proxy opens a new connection per request and burns ports and CPU on handshakes.

### 5. Blocked event loops and synchronous work

In Node.js, one synchronous operation, such as large JSON parsing, image processing or a CPU-heavy loop, blocks every request on that process. Under load this shows up as a sudden rise in p99 with modest CPU. Move heavy work to background jobs or worker threads, and measure event-loop lag alongside response time.

### 6. Timeouts and retry storms

When a dependency slows down, aggressive retries multiply the load on it at the worst possible moment. As ClickHouse's tail latency guide points out, a retry after a long timeout [rescues the request but books its full wait into the tail](https://clickhouse.com/resources/engineering/tail-latency), and retry storms feed the queueing problem. Set explicit timeouts on every outbound call, retry with backoff and jitter, cap total retries, and add circuit breakers.

Fan-out makes all of this worse. When one page touches many backend services, the slowest one sets the pace. Dean and Barroso showed that when a request touches 100 backends, a one-in-a-hundred slow response at each backend [delays 63% of user requests](https://clickhouse.com/resources/engineering/percentiles-vs-averages).

### Tune one thing at a time

Change one variable, rerun the same test, and compare. Load testing is an experiment, and changing three settings at once means you will never know which one helped. Keep every run's script, configuration and results, so you can show the before and after.

## What I would tell my past self

If I were starting the cba.com.pk tests again, these are the things I would get right on day one.

- Translate "concurrent users" into a request rate with Little's Law, using think time from real logs.
- Use an open, arrival-rate model for public traffic, so the test does not hide the latency it causes.
- Prove the load generator is not the bottleneck before trusting any result.
- Script weighted real journeys with varied data, not one URL.
- Hold peak load long enough for slow leaks to surface, then push past it to find the cliff.
- Judge results on p95, p99 and error rate, encoded as thresholds, never on averages.
- Record every run, change one variable at a time, and keep the reports.

That last point matters more than it sounds. I remember the scale of those tests, 15,000 to 25,000 concurrent users at roughly 4,000 to 7,000 requests per second, but not the exact p95 latency or error rate, so this article gives you methods rather than figures I cannot verify. Keep your reports. They are the evidence that turns "it handled the load" into a claim someone else can trust.

## Sources

- [Grafana k6: Open and closed models](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/)
- [Grafana k6: Running large tests](https://grafana.com/docs/k6/next/testing-guides/running-large-tests/)
- [k6 (legacy docs): Running large tests](https://k6.io/docs/testing-guides/running-large-tests)
- [Grafana k6: Fine-tune OS](https://grafana.com/docs/k6/latest/set-up/fine-tune-os/)
- [TechBeacon: Queuing theory for performance test analysis](https://techbeacon.com/app-dev-testing/are-you-using-queuing-theory-accelerate-performance-test-analysis?amp)
- [ACM Communications: Metrics that matter (Google SRE)](https://cacmb4.acm.org/magazines/2019/4/235621-metrics-that-matter)
- [ClickHouse: Percentiles vs averages](https://clickhouse.com/resources/engineering/percentiles-vs-averages)
- [ClickHouse: What is tail latency?](https://clickhouse.com/resources/engineering/tail-latency)
- [k6 OS tuning notes: ephemeral port range](https://yuechen-tech-notes.pages.dev/testing/load-testing/k6/k6-os-tuning)
