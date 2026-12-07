# Moving from usmanhafeez147.vercel.app to a custom domain

Do these in order on the same day. Do not copy `vercel.custom-domain.json` to the repo root before step 2, or the live site will redirect to a domain that does not exist yet.

1. Add the domain in Vercel (Project > Settings > Domains) and wait for DNS and SSL to show as valid.
2. Change `siteUrl` in `src/data/profile.ts` to `https://YOUR-DOMAIN.com`. Canonicals, sitemap, robots, Open Graph URLs and every JSON-LD `@id` read from it.
3. Copy `docs/vercel.custom-domain.json` to `vercel.json` in the repo root, replace `YOUR-DOMAIN.com`, then deploy. Vercel serves the 308 permanent redirect, which Google treats the same as a 301. (Alternatively, set usmanhafeez147.vercel.app to "Redirect to" the new domain in the Domains settings and skip the file.)
4. Add the new domain as a property in Google Search Console, submit `https://YOUR-DOMAIN.com/sitemap.xml`, then use Settings > Change of address from the old property.
5. Update `sameAs` links you control (GitHub, LinkedIn, Hashnode, dev.to, Medium) to the new URL, and update the IndexNow host in `scripts/indexnow.mjs` if it is hard-coded.
6. Keep the redirect in place permanently.
