# Usman Hafeez | Portfolio and Engineering Blog

Personal website of Usman Hafeez, System Architect and Full-Stack Tech Lead based in Faisalabad, Pakistan, with 9+ years of experience building SaaS platforms, cloud infrastructure and AI features.

**Live site:** https://usmanhafeez147.vercel.app

## What's inside

- **Portfolio:** summary, skills, experience, projects, certifications and contact details on a single fast page.
- **Engineering blog:** long-form technical articles on SaaS architecture, AWS and Kubernetes, AI agents, local LLMs, Next.js and DevOps, written in Markdown.
- **Landing pages:** `/saas-system-architect`, `/agentic-ai-architect` and `/full-stack-developer-faisalabad`, each aimed at one search intent so they do not compete with the homepage, which targets the name.
- **SEO built in:** per-page metadata, JSON-LD structured data (Person, WebSite, Blog, BlogPosting and breadcrumbs), generated Open Graph and Twitter images, an XML sitemap, robots.txt, an RSS feed at `/feed.xml`, an `llms.txt` guide for AI assistants, anchor ids on article headings, a web manifest and IndexNow submission.

## Tech stack

- Next.js 16 (App Router) with Cache Components and Partial Prefetching
- React 19 and TypeScript
- Tailwind CSS 4
- Geist fonts, self-hosted
- `marked` for rendering Markdown articles
- Vercel hosting, Vercel Analytics and Speed Insights, optional Google Analytics

## Project structure

```text
content/blog/          Markdown source of every article
public/                Static files: profile photo, article images, verification files
scripts/indexnow.mjs   Submits the live sitemap to IndexNow after a deploy
src/app/               Routes: home, blog, article pages, landing page, sitemap, robots, OG images
src/components/        Shared UI (header, sections, JSON-LD, service landing layout)
src/lib/schema.ts      Shared JSON-LD ids and the Service landing-page graph
src/data/profile.ts    All portfolio content: summary, skills, experience, projects
src/data/posts.ts      Article metadata: title, SEO title, description, date, keywords, related posts
src/lib/posts.ts       Loads and renders article Markdown
```

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Edit the content

**Portfolio text:** everything on the home page lives in `src/data/profile.ts`. Update that file and the page re-renders.

**Add an article:**

1. Write the article as `content/blog/<slug>.md`, starting with a `# Title` heading.
2. Add an entry at the top of the `posts` array in `src/data/posts.ts` with the same `slug`, a title, an SEO title under 60 characters, a description under 160 characters, the publish date, an optional `section`, keywords and up to two related posts. When you later change an article in a meaningful way, set its `updated` date: it feeds the sitemap, `dateModified` and the "Updated" line on the page.
3. Put any images in `public/blog/` and reference them as `/blog/<file>`.

The blog index, homepage article list, sitemap, RSS feed, `llms.txt` and Open Graph image update automatically.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_GA_ID` | No | Google Analytics measurement ID. Analytics is skipped when it is not set. |
| `SITE_URL` | No | Base URL used by the IndexNow script. Defaults to the live site. |

## Build and deploy

```bash
npm run build
npm start
```

Every push to `main` deploys to Vercel automatically. After a deploy, tell Bing and other IndexNow search engines about new or changed pages:

```bash
node scripts/indexnow.mjs
```

## Elsewhere

- LinkedIn: https://www.linkedin.com/in/usmanhafeez147
- GitHub: https://github.com/usmanhafeez147
- dev.to: https://dev.to/usmanhafeez147
- Hashnode: https://usmanhafeez147.hashnode.dev
- Medium: https://medium.com/@usmanhafeez147
