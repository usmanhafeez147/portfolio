# Running LangGraph Agents in Production

An agent that works in a notebook is a demo. An agent that survives a crashed worker, a flaky API, a model that loops, and a customer who closes the tab halfway through is a product. LangGraph gives you the primitives for the second kind, but it does not apply them for you.

This article covers what changes when a LangGraph agent leaves the prototype stage: durable state, bounded execution, safe retries, human approval, and the observability that tells you what actually happened. The examples use the Python API. The same concepts exist in LangGraph.js with camelCase names.

## Why demos break in production

A demo runs once, in one process, with a developer watching. Production breaks every one of those assumptions.

The process will restart mid-run, because deploys and autoscaling do that. A tool will time out, because third-party APIs do that. The model will occasionally choose the same tool five times in a row. And some actions, like issuing a refund or emailing a customer, cannot be taken back once they happen.

The common thread is that an agent run is a long, stateful, partially external transaction. Treat it like one. Most of what follows is ordinary distributed-systems discipline applied to a graph whose control flow is chosen by a language model.

## State, checkpointers and durable execution

The first production change is the checkpointer. LangGraph saves graph state at each step through it, keyed by a `thread_id`. That one mechanism powers [human-in-the-loop, time travel, fault tolerance and conversational memory](https://docs.langchain.com/oss/langgraph/checkpointers).

The in-memory savers are for tests only. The persistence docs are blunt about it: `MemorySaver` and `InMemorySaver` [keep checkpoints in RAM and lose them on restart](https://docs.langchain.com/oss/python/langgraph/persistence). In production, use `PostgresSaver` (or its async twin) with a connection pool.

```python
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool
from langgraph.checkpoint.postgres import PostgresSaver

pool = ConnectionPool(
    DB_URI,
    max_size=20,
    kwargs={"autocommit": True, "row_factory": dict_row},  # both required
)
checkpointer = PostgresSaver(pool)
checkpointer.setup()  # run once, ideally from your migration step

graph = builder.compile(checkpointer=checkpointer)
config = {"configurable": {"thread_id": f"order-{order_id}"}}
graph.invoke(inputs, config, durability="sync")
```

The connection settings are not optional. The package README says manually created connections must use [autocommit=True and row_factory=dict_row](https://pypi.org/project/langgraph-checkpoint-postgres/). Without `dict_row`, checkpointer operations fail with a `TypeError`, and without autocommit, `setup()` may not persist its tables.

Two details in that snippet matter. The `thread_id` is a business identifier, so a retry from the client lands on the same thread instead of starting a duplicate run. And `durability` is chosen deliberately.

### Pick a durability mode on purpose

LangGraph offers three [durability modes](https://docs.langchain.com/oss/python/langgraph/checkpointers). `exit` writes state only when the run ends or pauses, so a crash mid-run loses the intermediate steps. `async` writes while the next step executes, which is fast but can drop a checkpoint if the process dies at the wrong moment. `sync` writes before the next step starts, trading some latency for the strongest guarantee.

My rule of thumb: `sync` for any graph that touches money, orders or customer communication. `async` for read-heavy research or summarisation agents where rerunning a step costs only tokens.

### Checkpoints are not idempotency

This is a common and costly misunderstanding. Durable execution means LangGraph can resume a run. It does not mean every line of code runs exactly once.

On resume, nodes after the last checkpoint [run again, including LLM calls, API requests and interrupts](https://docs.langchain.com/oss/python/langgraph/checkpointers). The durable execution guide therefore asks you to keep workflows [deterministic and idempotent, and to wrap side effects in tasks](https://docs.langchain.com/oss/python/langgraph/durable-execution).

In practice that means three things:

- Give every external write an idempotency key derived from the thread and step, and let the receiving service enforce it.
- Put each side effect in its own node or `@task`, so a resume skips completed effects instead of repeating them.
- Record a receipt (the provider's ID) in state immediately after the effect, so a human can reconcile an ambiguous outcome.

Checkpointing helps you recover a workflow. Idempotency is what makes recovery safe.

### Plan for growth and schema change

Checkpoints accumulate. The docs recommend [pruning them periodically or setting a retention policy](https://docs.langchain.com/oss/python/langgraph/persistence). A nightly job that deletes threads older than your support window is usually enough.

State schema changes deserve the same care as database migrations. A thread checkpointed under yesterday's schema will resume under today's code. Add fields with defaults, never rename keys in place, and test a resume against a real checkpoint from production before you deploy.

## Bounding loops, retries and tool failures

An agent's control flow is decided at runtime by a model. That is the feature, and it is also the risk. Every loop needs a ceiling, and every external call needs a failure policy.

### Set a recursion limit that reflects the task

LangGraph stops runaway graphs with `recursion_limit`, a cap on the number of super-steps in one run. Do not rely on the default. It has [changed between LangGraph releases](https://book.st-hakky.com/en/data-science/langgraph-graphrecursionerror-solution), with 25 in older references and a much higher value in newer documentation. Work out the longest legitimate path through your graph, add headroom, and set the limit explicitly per invocation.

```python
from langgraph.errors import GraphRecursionError

try:
    result = graph.invoke(inputs, {**config, "recursion_limit": 40})
except GraphRecursionError:
    mark_for_review(thread_id, reason="step budget exceeded")
```

A recursion error is a signal, not just an exception. It usually means the model is stuck retrying a tool that keeps returning something it cannot use. Route these runs to a human queue and look at the trace.

### Retry the transient, never the logical

Retries in LangGraph are [opt-in per node](https://docs.langchain.com/oss/javascript/langgraph/fault-tolerance). A `RetryPolicy` gives you exponential backoff, jitter and a predicate that decides which exceptions count.

The default predicate is [intentionally conservative](https://langchain.com/blog/fault-tolerance-in-langgraph). It retries connection errors and 5xx responses, but not `ValueError` or `TypeError`, because retrying a bug only burns tokens. Keep it that way, and add your provider's rate-limit error explicitly.

From LangGraph 1.2 you can also cap each attempt with a timeout. When it fires, LangGraph raises `NodeTimeoutError`, [clears the writes from the failed attempt, and lets the retry policy decide](https://docs.langchain.com/oss/python/langgraph/fault-tolerance) what happens next.

```python
from langgraph.types import RetryPolicy

builder.add_node(
    "call_crm",
    call_crm,
    retry_policy=RetryPolicy(max_attempts=3, initial_interval=0.5, backoff_factor=2.0, jitter=True),
)
```

### Decide what happens after the last retry

Retries eventually run out. The question is whether the whole run should fail or degrade gracefully. Newer releases add an `error_handler` that [runs only after retries are exhausted](https://langchain.com/blog/fault-tolerance-in-langgraph) and receives the failing node's name and exception. If your version predates it, catch the failure inside the node and write an explicit status to state, then route on that status with a conditional edge.

Either way, the principle is the same. A failed tool is a state the graph understands, not a stack trace the user sees.

### Treat model output as untrusted input

The model's tool arguments are user input that happens to come from a machine. Validate them against a schema before execution, and reject calls outside the tool's permitted scope. Prompt injection [remains the top risk](https://www.csoonline.com/article/3698533/owasp-lists-10-most-critical-large-language-model-vulnerabilities.html) in OWASP's list for LLM applications, and in an agent a successful injection turns into an action, not just a bad answer.

The practical defence is least privilege. OWASP advises [limiting tools to the minimum and avoiding open-ended functions](https://www.csoonline.com/article/575497/owasp-lists-10-most-critical-large-language-model-vulnerabilities.html) such as running shell commands or fetching arbitrary URLs. A `refund_order(order_id, amount)` tool with a server-side cap is safer than a generic `call_api(url, body)` tool, whatever the prompt says.

## Human in the loop with interrupts

Some actions should never be fully autonomous. LangGraph's answer is `interrupt()`. Calling it inside a node [saves the graph state and waits for you to resume](https://docs.langchain.com/oss/python/langgraph/interrupts), indefinitely if needed. You resume with `Command(resume=...)` on the same thread, and that value becomes the return value of `interrupt()`.

```python
from langgraph.types import interrupt, Command

def approve_refund(state):
    decision = interrupt({
        "action": "refund",
        "order_id": state["order_id"],
        "amount": state["amount"],
    })
    if decision["approved"]:
        return Command(goto="issue_refund")
    return Command(goto="notify_declined")

# later, from your approval UI or API
graph.invoke(Command(resume={"approved": True}), config)
```

Because the pause lives in the checkpointer, the approver can respond hours later from a different server. That is what makes interrupts usable for real approval workflows rather than terminal prompts.

### The rules that bite

Interrupts have a few [rules](https://docs.langchain.com/oss/python/langgraph/interrupts) that look minor in the docs and cause real incidents in production.

1. The node restarts on resume. Execution does not continue from the `interrupt()` line, so everything above it runs again.
2. Side effects before an interrupt must be idempotent. Better still, put them after the interrupt or in a separate node.
3. Do not wrap `interrupt()` in a bare `try/except`. It pauses by raising a special exception, and a broad handler swallows it.
4. Keep interrupt calls in the same order on every run. Resume values are matched by position.
5. Pass only JSON-serialisable payloads.

The first two rules combine dangerously. A node that sends an email and then asks for approval will send the email twice.

### Where to put approvals

Approval belongs in front of actions that are irreversible, costly or visible to customers. It does not belong on every tool call, because reviewers who see fifty approvals an hour start clicking approve without reading.

I use a simple test. If the action can be undone cheaply, let the agent take it and log it. If it moves money, contacts a customer or deletes data, interrupt. Excessive agency has climbed to [third place in OWASP's 2026 ranking](https://blog.checkpoint.com/ai-security/reading-the-signals-in-the-owasp-llm-top-10-2026/), which is a fair reflection of how often agents are given more autonomy than their task needs.

## Observability, evaluation, deployment and cost

### Trace every run

You cannot debug an agent from application logs. You need the full trajectory: which node ran, what the model saw, which tool it chose and what came back. LangSmith does this for LangGraph with [two environment variables](https://docs.langchain.com/oss/javascript/langgraph/observability), `LANGSMITH_TRACING=true` and an API key. Langfuse and OpenTelemetry-based tools are reasonable alternatives if you need self-hosting.

Tag each run with the thread ID, tenant, graph version and environment. When a customer reports a bad answer, you want to find that exact trace in seconds.

One warning: traces store every input and output, so [personal data ends up in them by default](https://genai4a11.github.io/concepts/langsmith.html). Mask or redact sensitive fields before they leave your process, and set retention to match your privacy policy.

### Turn traces into tests

Observability is common. Evaluation is not. LangChain's own survey found that [89% of teams instrument observability, but only 52% run offline evals and 37% run online evals](https://www.langchain.com/articles/llm-monitoring-observability).

The gap matters because prompt and model changes silently shift behaviour. The workflow that closes it is simple. Save failing production traces to a dataset, write a check for each failure mode, and run the dataset in CI before any prompt, model or graph change ships. [Offline evals compare a new version against known examples before release, while online evals grade live traffic](https://www.langchain.com/resources/what-is-langsmith) where no expected answer exists.

For agents, evaluate the trajectory as well as the final answer. An agent that reaches the right answer after nine tool calls instead of three is a cost and latency regression, even if the output looks identical.

### Choose where the run lives

A LangGraph run executes inside one process. As Temporal's team puts it, [if that process dies, the run dies with it](https://temporal.io/blog/temporal-langgraph-plugin-durable-execution). The checkpointer lets you resume, but something still has to notice the dead run and resume it.

You have three reasonable options:

- **LangGraph's Agent Server** (via LangSmith Deployment), where [persistence is handled for you](https://docs.langchain.com/oss/python/langgraph/persistence).
- **Your own service** behind a queue: an API that enqueues runs, workers that invoke the graph, and a sweeper that resumes threads whose last checkpoint is stale.
- **A durable execution engine** around the graph, such as Temporal's [LangGraph plugin](https://temporal.io/blog/temporal-langgraph-plugin-durable-execution) or [Azure Durable Task](https://techcommunity.microsoft.com/blog/appsonazureblog/introducing-azure-durable-task-for-langgraph-agents/4574019), which adds worker failover and per-step retries.

For most teams, the second option is the right starting point. It uses infrastructure you already operate, and the boundaries are easy to reason about.

### Put a budget on every run

Agents are the easiest way to turn a pricing page into an incident. Give every run a token and tool-call budget, stored in state and checked by a conditional edge, and stop gracefully when it is spent. Route simple classification steps to a small model and keep the large model for planning. Cache deterministic tool results. Then put cost per successful task on the same dashboard as latency and error rate, because that is the number your business actually cares about.

## A pre-launch checklist

Before a LangGraph agent takes real traffic, I want a yes to each of these.

- A Postgres checkpointer with a pooled connection, a deliberate durability mode, and a retention job
- Thread IDs derived from business identifiers, so client retries do not create duplicate runs
- Every external write isolated in its own node or task, with an idempotency key and a stored receipt
- An explicit recursion limit and a per-run token and tool-call budget
- Retry policies on transient failures only, plus a defined path for exhausted retries
- Schema validation and least-privilege scopes on every tool
- Interrupts in front of irreversible, costly or customer-visible actions, with no side effects above them
- Tracing with PII redaction, tagged by thread, tenant and graph version
- An evaluation dataset built from real failures, run in CI on every prompt, model or graph change
- A plan for resuming runs whose worker died

None of this is exotic. It is the same discipline we apply to payments, queues and distributed transactions. The difference with agents is that the model chooses the path at runtime, so the guardrails have to live in the graph rather than in the code you wrote in advance. For the tracing side in more depth, see [tracing AI agents with OpenTelemetry](/blog/tracing-ai-agents-opentelemetry-genai).

## Sources

- [LangGraph: Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [LangGraph: Checkpointers and durability modes](https://docs.langchain.com/oss/python/langgraph/checkpointers)
- [LangGraph: Durable execution](https://docs.langchain.com/oss/python/langgraph/durable-execution)
- [LangGraph: Interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts)
- [LangGraph: Fault tolerance](https://docs.langchain.com/oss/python/langgraph/fault-tolerance)
- [langgraph-checkpoint-postgres on PyPI](https://pypi.org/project/langgraph-checkpoint-postgres/)
- [LangChain blog: Fault tolerance in LangGraph](https://langchain.com/blog/fault-tolerance-in-langgraph) (June 2026)
- [LangChain: LLM observability and monitoring](https://www.langchain.com/articles/llm-monitoring-observability)
- [Temporal: LangGraph plugin adds durable execution](https://temporal.io/blog/temporal-langgraph-plugin-durable-execution) (July 2026)
- [Check Point: Reading the signals in the OWASP LLM Top 10 2026](https://blog.checkpoint.com/ai-security/reading-the-signals-in-the-owasp-llm-top-10-2026/)
- [CSO Online: OWASP's most critical LLM vulnerabilities](https://www.csoonline.com/article/3698533/owasp-lists-10-most-critical-large-language-model-vulnerabilities.html)
