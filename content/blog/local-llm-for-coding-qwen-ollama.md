# Which Local LLM for Coding on 8, 16 or 32 GB of RAM? Qwen2.5-Coder vs Qwen3-Coder on Ollama

**Short answer:** with 16 GB of RAM, run `qwen2.5-coder:7b`. With 8 GB, start with `qwen2.5-coder:3b`. With 32 GB, or a graphics card with 24 GB, run `qwen3-coder:30b`. On my 16 GB MacBook Air the 7B model writes about 12 tokens per second and found the race condition in my code review test.

## Which model for your memory

| Memory | Model | What to expect |
|---|---|---|
| 8 GB RAM | `qwen2.5-coder:3b` (1.9 GB) | Quick answers for small snippets |
| 16 GB RAM | `qwen2.5-coder:7b` (4.7 GB) | Functions, fixes, reviews of one file |
| 32 GB RAM, or a 24 GB graphics card | `qwen3-coder:30b` (19 GB) | The strongest answers here |

The download size is not the whole cost: the context (your code and the conversation) needs memory on top, and so does everything else you have open. That is why I suggest the 3B for 8 GB: the 7B can load, but it leaves little room for an editor and a browser.

To try the 16 GB pick:

```bash
ollama run qwen2.5-coder:7b
```

## Why I went looking

I run a small code-agent chat in n8n that answers coding questions and reviews snippets for me. It started on gemma4:12b, a good general model, but every answer felt slow. I wanted something that runs on my own machines, costs nothing per request, and keeps client code off third-party APIs. After trying a few models I settled on Qwen's coding models, and this post shows the numbers behind that choice.

Everything here was measured on my own hardware with Ollama. I use two machines: a MacBook Air (M1, 16 GB of memory), and a Windows PC with an NVIDIA GPU. The detailed benchmarks below are from the Mac. I will add the Windows figures in a follow-up.

## The shortlist

These are the four models I tried, all pulled with Ollama:

| Model | Pull command | Download | Where it fits |
|---|---|---|---|
| Qwen2.5-Coder 3B | `ollama pull qwen2.5-coder:3b` | 1.9 GB | Very fast, fine for small snippets, weaker on bigger tasks |
| Qwen2.5-Coder 7B | `ollama pull qwen2.5-coder:7b` | 4.7 GB | The best first try on a 16 GB laptop |
| Qwen3.5 9B | `ollama pull qwen3.5:9b` | 6.6 GB | Newer, still small, and not a coding-only model |
| Qwen3-Coder 30B | `ollama pull qwen3-coder:30b` | 19 GB | The strongest coder here, only with plenty of memory |

Two things matter more than the parameter count: whether the whole model fits in GPU memory, and whether the model was trained for code. Qwen2.5-Coder 7B is about 40% smaller than gemma4:12b and was trained specifically on code, which is why the switch made such a difference in my n8n workflow.

## How I measured

You do not need a benchmark suite to compare local models. Ollama reports its own timings, and two of them tell you almost everything:

- **Prompt processing speed:** how fast the model reads your input. This matters for code review, where you paste a whole file.
- **Generation speed:** how fast it writes the answer, in tokens per second. This is what you feel while waiting.

From the command line, add `--verbose` and Ollama prints both after the answer:

```bash
ollama run qwen2.5-coder:7b --verbose "Write a debounce function in JavaScript"
```

Look for `prompt eval rate` and `eval rate` at the end. If you call the HTTP API instead, the response includes the raw counts and durations, so you can compute the same numbers in your own code:

```javascript
const res = await fetch("http://localhost:11434/api/generate", {
  method: "POST",
  body: JSON.stringify({
    model: "qwen2.5-coder:7b",
    prompt: "Write a debounce function in JavaScript. Code only.",
    stream: false,
    options: { temperature: 0, num_predict: 400 },
  }),
}).then((r) => r.json());

// durations are in nanoseconds
const genTps = res.eval_count / (res.eval_duration / 1e9);
const promptTps = res.prompt_eval_count / (res.prompt_eval_duration / 1e9);
console.log({ genTps, promptTps, totalSeconds: res.total_duration / 1e9 });
```

I set the temperature to 0 so every run gets the same answer, and capped the output length so the timings are comparable.

## Results on the MacBook Air

Model: qwen2.5-coder:7b with the default Q4_K_M quantization (4.7 GB), Ollama 0.40, running entirely on the Apple GPU. I gave it three tasks that look like my real work.

| Task | Input tokens | Output tokens | Generation speed | Total time |
|---|---|---|---|---|
| Express middleware that rate-limits by IP with Redis | 62 | 400 | 11.9 tokens/s | 39.3 s (incl. 4.9 s model load) |
| Review a NestJS wallet service and fix a race condition | 553 | 350 | 11.4 tokens/s | 35.7 s |
| Small debounce function | 42 | 50 | 12.4 tokens/s | 4.3 s |

Prompt processing ran at about 100 to 140 tokens per second, so even pasting a 500-token file adds only a few seconds before the answer starts.

Speed is only half of the picture, so I also checked whether the answers were right:

- **Rate limiter:** it used `ioredis` with `INCR` and `EXPIRE`, which is the correct fixed-window pattern, and explained it briefly.
- **Wallet review:** this was the real test. The code read two balances, changed them and saved them separately. The model named the race condition, rewrote the transfer inside a MongoDB transaction with a session, and added the checks I had left out on purpose: a missing wallet and a zero or negative amount.
- **Debounce:** correct, with `setTimeout` and `clearTimeout`.

For a 4.7 GB model on a fanless laptop, that is genuinely useful.

## What 12 tokens per second feels like

Twelve tokens per second is slower than you read, but not by much. A short function or a one-line fix arrives in a few seconds. A full answer of 350 to 400 tokens, such as a review with a fixed file, takes 30 to 40 seconds. That is fine for a background agent in n8n, where nobody stares at the screen. It is too slow for autocomplete in an editor, where you want results in under a second.

The first request after a pause also pays a model load time, about 5 seconds here, while Ollama moves the weights back into memory. If you call the model often, keep it loaded by setting `keep_alive` in the API request or the `OLLAMA_KEEP_ALIVE` environment variable.

## Qwen3-Coder on the GPU machine

On my Windows PC with an NVIDIA GPU I also ran Qwen3-Coder 30B, and for coding tasks it was the faster of the two despite being much larger. That sounds wrong until you look at how it is built. Qwen3-Coder 30B is a mixture-of-experts model: it stores 30 billion parameters, but only about 3 billion are active for each token. You need enough memory to hold all 19 GB, but each token costs roughly what a small model costs, so a card that can fit it runs it quickly.

So the question is not how big the model is, but whether all of it fits. On a 24 GB card or a 32 GB Mac it does. On a 16 GB machine it does not: part of it falls back to the processor, and the speed goes with it. There, stay with the 7B, or try Qwen3.5 9B if you want something newer.

## Mistakes that make a local model look slow

Most "local models are too slow" complaints I have seen come from setup, not the model:

1. **Ollama inside Docker on a Mac.** Docker on macOS cannot use the Apple GPU, so the model runs on the CPU at a fraction of the speed. Install the native Ollama app instead. If n8n runs in Docker, point it at `http://host.docker.internal:11434`.
2. **The model does not fit in memory.** Run `ollama ps` while it is answering. The PROCESSOR column should say `100% GPU`. Anything with CPU in it means part of the model spilled over.
3. **Chat memory that grows forever.** An agent that resends the whole conversation on every message gets slower with each reply. Start a fresh session when you test speed, and trim old messages in production.
4. **A small context window for big files.** With less than 24 GB of graphics memory, Ollama [starts models with a 4,096-token context](https://docs.ollama.com/context-length), and that is what I got here. A longer file is cut off without a clear warning. Raise it with the `num_ctx` option, and remember that a bigger context uses more memory. Qwen2.5-Coder goes up to 32K tokens and Qwen3-Coder up to 256K.

## Common questions

### Is 8 GB of RAM enough for a local coding model?

Yes, for small jobs. `qwen2.5-coder:3b` is a 1.9 GB download and handles short functions and explanations. Do not expect it to review a large file well.

### Can I run Qwen3-Coder 30B with 16 GB of RAM?

Not usefully. The model alone is 19 GB, more than the whole machine has. Use `qwen2.5-coder:7b` instead.

### Is Qwen3-Coder better than Qwen2.5-Coder?

For bigger tasks, yes, if you have the memory for it. On a laptop, a 7B model that fits is more useful than a 30B model that does not.

### Can a local model replace Copilot or a cloud model?

For snippets, single-file reviews and private code, often. For changes across many files, no.

## What I use now

My n8n code agent runs on qwen2.5-coder:7b on the Mac. It answers small questions in a few seconds, handles real code reviews well, and costs nothing per request. For heavier work I switch to Qwen3-Coder 30B on the GPU machine.

Measure on your own hardware before you decide: the numbers take five minutes to collect and they settle the argument.
