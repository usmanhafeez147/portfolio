import { modifiedDate, posts } from "@/data/posts";
import { profile } from "@/data/profile";

const escape = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const rfc822 = (date: string) => new Date(`${date}T00:00:00Z`).toUTCString();

/** RSS 2.0 feed of every article, newest first, for feed readers and search engines. */
export function GET() {
  const blogUrl = `${profile.siteUrl}/blog`;
  const latest = posts.map(modifiedDate).sort().at(-1) ?? posts[0]?.published;
  const items = posts
    .map((post) => {
      const url = `${blogUrl}/${post.slug}`;
      const categories = post.keywords
        .map((keyword) => `      <category>${escape(keyword)}</category>`)
        .join("\n");
      return `    <item>
      <title>${escape(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escape(post.description)}</description>
      <pubDate>${rfc822(post.published)}</pubDate>
      <dc:creator>${escape(profile.name)}</dc:creator>
${categories}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escape(`${profile.name} Engineering Blog`)}</title>
    <link>${blogUrl}</link>
    <description>Articles on SaaS architecture, cloud, AI agents and more by ${escape(profile.name)}.</description>
    <language>en</language>
    <lastBuildDate>${latest ? rfc822(latest) : new Date(0).toUTCString()}</lastBuildDate>
    <atom:link href="${profile.siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
