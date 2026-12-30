import { posts } from "@/data/posts";
import { profile, projects } from "@/data/profile";

/**
 * llms.txt (llmstxt.org): a short Markdown guide to the site for AI assistants
 * and answer engines, listing the main pages and every article.
 */
export function GET() {
  const site = profile.siteUrl;
  const articles = posts
    .map((post) => `- [${post.title}](${site}/blog/${post.slug}): ${post.description}`)
    .join("\n");

  const liveProjects = projects
    .flatMap((p) => ("url" in p && p.url ? [`- [${p.name}](${p.url}): ${p.blurb}`] : []))
    .join("\n");

  const text = `# ${profile.fullName} (${profile.name})

> ${profile.name} is a ${profile.title} based in Faisalabad, Pakistan, with 9+ years of experience building multi-tenant SaaS platforms, cloud infrastructure on AWS EKS and Kubernetes, and agentic AI systems. This site is the portfolio and engineering blog of ${profile.name}.

## Main pages

- [Portfolio](${site}/): summary, skills, experience, projects, certifications and contact details
- [SaaS System Architect](${site}/saas-system-architect): multi-tenant SaaS architecture on AWS EKS and Kubernetes
- [Agentic AI Architect](${site}/agentic-ai-architect): AI agents, LangGraph and MCP servers
- [Full-Stack Developer in Faisalabad](${site}/full-stack-developer-faisalabad): hiring and contact
- [Blog](${site}/blog): every article, newest first

## Live projects

${liveProjects}

## Articles

${articles}

## Optional

- [RSS feed](${site}/feed.xml)
- [Sitemap](${site}/sitemap.xml)
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
