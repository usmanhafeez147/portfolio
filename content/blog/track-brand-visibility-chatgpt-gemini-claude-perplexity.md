# Tracking How ChatGPT, Gemini, Claude and Perplexity Talk About Your Brand

**In short:** ask each assistant the questions your customers ask, with web search on, and store every answer. Record whether your brand is named, in what place, which pages are cited and in what tone, and do the same for competitors. Answers change from day to day, so repeat the questions and report rates over time, not a single snapshot.

More and more buyers ask an AI assistant before they ask Google: "what is the best cold email tool for a small agency?" or "which CRM works with LinkedIn?". If an assistant names three competitors and not you, you lost that buyer without ever seeing the search. Rank trackers cannot show this, because there is no results page to rank on.

So in the outreach platform I am building, which covers lead lists, campaign sequences, a shared inbox, ads and SEO tools, I added **Brand Radar**. It asks four AI assistants the questions a team's customers ask, with web search turned on the way people use them, and reads every answer. It records whether the brand is named, in what place, which pages are cited and in what tone, and tracks the same for the brand's competitors. This article explains how it works and the problems each assistant's API threw at me.

## The idea: questions, platforms, answers

A team sets up Brand Radar on one of its SEO projects:

- **The brand**: its name, a few aliases, and its domain (from the project).
- **Up to ten competitors**, each with a name, aliases and a domain.
- **Prompts**: the questions to ask, such as "best LinkedIn automation tool for recruiters". The number of active prompts is a plan limit, and an AI helper can suggest prompts for a topic.
- **A frequency**: daily or weekly.

On each run, every active prompt is asked on every platform that is set up, and each answer is stored and analysed. Platforms are not interchangeable here. With a chatbot feature you pick one provider and keep a backup. In Brand Radar, the whole point is to compare platforms, so every platform with a key runs. A super admin sets each platform's key and model in the admin portal.

## Four APIs, one shape

Every platform adapter exposes the same function:

```js
ask({ apiKey, model, baseUrl }, question) // -> { text, citations: [{ url, title }] }
```

Getting there took different work for each one.

**ChatGPT** uses the OpenAI Responses API with its `web_search` tool. The answer text comes in `output_text` parts, and cited pages come as `url_citation` annotations. The search step can also list sources the model read but did not cite inline, so those are added after the cited ones. Refusals arrive as a `refusal` content part and are reported as errors, not as empty answers.

**Gemini** uses `generateContent` with Google Search grounding. Its sources are not the pages themselves but Google redirect links. To know which site was cited, each redirect is followed one step with `redirect: "manual"`, and the `Location` header is read. If that fails, the grounding chunk's domain is kept as the source instead. Thinking parts are dropped from the text.

**Claude** uses the Messages API with the web search tool, through the official SDK. A long search can end a response with `stop_reason: "pause_turn"`, meaning the turn is not finished. The adapter sends the partial response back as the assistant's message and asks again, for up to four rounds. Inline citations come from `web_search_result_location` blocks. When Claude cites nothing inline, the pages its searches returned are used instead. Search errors are reported with their code, which helps when an organization has not allowed web search for its key.

**Perplexity** uses the Sonar chat completions API, which always searches. Reasoning models put their thinking in `<think>` tags at the start of the content, which is stripped before the answer is read. Sources come from `search_results`, or from the older `citations` list of plain URLs.

Finally, every adapter's citations go through the same cleaner. It keeps only `http` and `https` links, removes duplicates while keeping the order of first appearance, trims titles, and stops at 30 citations. Errors are thrown as a shared `LlmError` that says whether the failure is worth retrying, such as a 429 or a 5xx.

## Reading an answer

Once every platform returns the same shape, one function reads them all. For the brand and each competitor, it finds the first place in the text where any of their names appears. The names are the brand name, every alias, and the domain.

Matching needed care. A plain `includes` would find "Notion" inside "notional" and "Monday" in every answer that mentions a weekday. So names are matched as whole words, case-insensitively, using Unicode-aware boundaries (`\p{L}` and `\p{N}`), so names in other scripts and names with digits work too. Regex characters in names are escaped, and names shorter than two characters are ignored.

From those positions it derives:

- **Mentioned**: whether the brand is named at all.
- **Place**: the brand's position among the tracked brands the answer names, where 1 means it was named first. Place among competitors is more meaningful than a character offset, because answers vary so much in length.
- **Cited pages**: each citation's host, with `www.` removed, matched against the brand's and competitors' domains, subdomains included. That shows whether the assistant linked to your site, a competitor's, or neither.

**Sentiment** is the one judgement that needs a model. When an answer mentions the brand, a small call to whichever text AI provider the admins have chosen for the product rates how the answer speaks of it: positive (recommends or praises it), neutral (only lists or describes it) or negative (warns against it). The call uses a strict JSON schema with three allowed values. The answer is passed wrapped in `<untrusted>` tags, with anything that looks like a secret scrubbed out, because it is text from the open web and may contain instructions aimed at whatever model reads it. If sentiment fails, the answer is still kept, just without a rating.

## Running it on a schedule

The questions run in a separate background-jobs service, not in the API. A scheduler wakes up every hour and claims due projects one at a time with an atomic `findOneAndUpdate`. It finds a radar whose next run is due, that has an active prompt and that is not locked, and sets a lock an hour into the future in the same operation. Two workers can never run the same project, and a crashed run frees itself when the lock expires.

Inside a run, questions are asked four at a time across platforms. A failed question is not silently dropped: it is stored as an answer with its error, so the report can show what did not run. If every question in a run fails, the radar records a clear message to check the platform keys. When nothing is set up at all, the scheduler does nothing and does not move the next run forward.

The Brand Radar platform code is shared by the API, which uses it to list models and test keys, and by the jobs service, which asks the questions. The jobs service is self-contained and has its own copy of every file it needs. A contracts test fails if any shared file, such as a model, a repository, the encryption helper or the LLM provider list, differs between the two services. That keeps two deployables independent without letting them drift apart.

## The report

The dashboard aggregates answers over a period, with a MongoDB `$facet` pipeline doing most of the work in one query:

- **Mention rate**: the share of answers that name the brand, and the same for each competitor.
- **Share of voice**: the brand's share of all tracked brand mentions.
- **Average place** when named, and how often the brand's own site is cited.
- **By platform**: the same numbers for each assistant, because it is common for one assistant to recommend you and another to ignore you.
- **Over time**: a daily series, to see whether new content moved anything.
- **By prompt**: each question with each platform's latest full answer, the cited pages and the sentiment.
- **Most-cited pages and sites**: often the most useful part, because it shows which review sites and articles the assistants trust for your category. Those are the places worth getting into.

## What I learned

- **Normalise at the edge.** Four very different APIs became one `{ text, citations }` shape in the adapters, so analysis, storage and reporting never need to know which assistant answered.
- **Treat answers as untrusted input.** They are web content, and anything sent on to another model gets wrapped and scrubbed.
- **Keep failures as data.** Storing a failed question with its error made the reports honest and made broken keys obvious.
- **Measure place, not just presence.** Being named fifth in a list of five is different from being the first recommendation.

AI answers change from day to day and differ between runs, so these numbers are trends, not rankings. That is why Brand Radar asks the same questions repeatedly and reports rates over time instead of a single snapshot. If you are working on being found by AI agents as well as by people, see my guide to [making a website agent-ready with WebMCP](/blog/webmcp-make-website-agent-ready).
