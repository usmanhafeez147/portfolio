# Building Keyword Research on DataForSEO: Caching Paid API Calls and Enforcing Plan Limits

**In short:** design around the bill. Share one cache across all teams and normalise keywords before they become cache keys. Reserve each search with an atomic update that includes the plan limit, and release it if the call fails. Check the provider's own status codes as well as HTTP, because a 200 response can contain a failed task.

Keyword research looks like a simple feature: type a keyword, see its search volume, difficulty and related ideas. Behind it is a data provider that bills every request. In a multi-tenant SaaS, that means every search a customer runs costs real money, and the feature has to be designed around that cost from the first line.

This article explains how I built keyword research for the outreach platform I am working on, a SaaS with lead lists, campaigns, a shared inbox, ads and a set of SEO tools. It covers the DataForSEO integration, a cache shared across every team, plan limits that cannot be overspent under concurrency, and a few details that keep the feature dependable when the provider is not.

## What a search returns

A user enters a keyword and a country, and optionally a city. One search returns:

- **The numbers**: monthly search volume, keyword difficulty, cost per click, competition and the main search intent (informational, navigational, commercial or transactional).
- **History**: monthly volumes for the last 12 months, to show seasonality.
- **Google's top 10 results**, in the chosen city if there is one, because local results can differ a lot from national ones.
- **Up to 300 keyword ideas**, most searched first, which the user can filter, sort and export as CSV, or send to the rank tracker with one click.

There is also a deeper view of Google's top 100, and a list of the team's recent searches, so the same research is never lost.

Under the hood this is three DataForSEO endpoints. Labs `keyword_overview` provides the numbers and history, Labs `keyword_ideas` provides the related keywords, and the SERP API provides the live results. The overview and ideas calls run in parallel. Search data is per country (DataForSEO does not provide volumes per city), while the results page uses the city's location code when one is chosen.

## One small client, one shape

All of DataForSEO goes through one `call()` function. It adds Basic authentication, sets a 90-second timeout, and turns every way the API can fail into a single `DataForSeoError` with a code the rest of the app can act on:

- no account configured: `keyword_data_not_configured` (HTTP 503)
- login refused: `keyword_data_auth`
- account out of credit (DataForSEO's `40200`): `keyword_data_balance`
- a task-level error inside an otherwise successful response, which DataForSEO reports per task

That last point matters. DataForSEO wraps results in tasks, and a response can return HTTP 200 with a failed task inside. Checking only the HTTP status would store an empty result as a success, and that empty result would then sit in the cache for a week.

Each keyword item is converted to the app's own row shape in one function: volume, difficulty, CPC, competition and its level, intent, and the last 12 months sorted by date. An intent that is not one of the four known values becomes `null` instead of leaking into the UI.

## The account lives in the admin portal

The DataForSEO login is not an environment variable. Platform admins enter it in the admin portal, where it can be switched on and off. The password is stored encrypted with AES-256-GCM, so a database leak on its own does not expose it. The client reads the account at most every 30 seconds and keeps it in memory in between, so changing the account takes effect within half a minute without a redeploy, and searches do not hit the database for credentials each time.

If the encryption key changes and the stored password can no longer be decrypted, the client logs a clear message and treats the feature as not configured, instead of crashing every search.

## A cache shared by every team

Keyword data does not change by the minute. The volume for "crm for recruiters" in the United States is the same for every customer who asks this week. So results are cached for a week, **shared across all teams**:

- **The cache key** is the kind of request, the country, the city and the keyword, for example `research|us||crm for recruiters` for a national search, with the city's location code between the two bars for a local one.
- **Keywords are normalised before they become keys.** They are trimmed, lowercased and have repeated spaces collapsed, and they are limited to 80 characters and 10 words (DataForSEO's own limits). "CRM  for Recruiters" and "crm for recruiters" are one cache entry, not two bills.
- **Expiry is handled by MongoDB.** Each cache document has an `expiresAt` date with a TTL index, so the database deletes stale entries without a clean-up job.

A cache hit costs nothing and returns instantly, with the time the data was fetched so the UI can say how fresh it is. Across many teams researching the same market, the hit rate is high, and the provider bill grows with the number of distinct keywords, not the number of searches.

## Plan limits that cannot be overspent

Each plan has a monthly allowance of keyword searches. The rule I chose is simple to explain to customers: **a new search counts, and a repeat of a cached search within the week does not.** That is also fair, because a cached result costs the platform nothing.

Counting correctly is harder than it looks. A naive "read the count, check it, run the search, add one" lets ten parallel requests all pass the check before any of them adds one. So the allowance uses **reserve, then release**:

1. **Reserve** before calling the provider: one atomic update that adds one to the team's counter, but only if the counter is still at most the limit minus one. That condition is part of the update's filter, so MongoDB checks and increments in one step. If nothing was updated, the limit is reached, and the request fails with a 402 and a clear message before any money is spent.
2. **Call DataForSEO.**
3. **Release** if the call fails: an atomic decrement, so the customer is not charged for a search that returned nothing.

The monthly reset works the same way. Each team's usage carries the current period. The first time a team's usage is read or reserved in a new month, a single conditional update notices the period has changed and resets every counter, so no scheduled job has to run at midnight on the first of the month.

The order of operations in a search is therefore: check the cache (free), reserve (atomic), fetch, store in the cache, then return. Only a real provider call can use up the allowance.

## Failing gracefully

The live results page is the least important part of a search, and the SERP API is the slowest and most likely call to fail. So a failure there is caught and recorded next to the result, and the volume, history and ideas are still returned and cached. The user still gets their numbers, and the response carries a short note that the results page could not be loaded.

Provider errors are translated for the right audience. An admin problem such as missing credentials, a refused login or no credit shows the customer a neutral "keyword research is not available right now; your platform admin has been asked to check the data account". It does not show the customer a billing error that belongs to someone else.

## What I would tell someone building on a paid data API

- **Design for the bill first.** Decide what is cached, for how long and shared by whom before you build the UI.
- **Normalise inputs before they become cache keys.** Case and spacing differences are free cache misses otherwise.
- **Use atomic conditional updates for quotas.** Put the limit check in the update's filter. Reserve before the call and release on failure.
- **Check the provider's own status codes, not only HTTP.** A 200 with a failed task inside is still a failure, and it must never be cached.
- **Keep secondary data optional.** A slow or failing extra call should not take the main answer down with it.

This is the same feature set that sits next to Brand Radar, which [tracks how ChatGPT, Gemini, Claude and Perplexity talk about a brand](/blog/track-brand-visibility-chatgpt-gemini-claude-perplexity). For more on running multi-tenant platforms at scale, see [how we serve 100+ client websites from one multi-tenant SaaS on AWS EKS](/blog/multi-tenant-saas-aws-eks).
