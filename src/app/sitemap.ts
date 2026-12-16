import type { MetadataRoute } from "next";
import { modifiedDate, posts } from "@/data/posts";
import { profile, SITE_UPDATED } from "@/data/profile";

// Landing pages that each target a distinct intent (no overlap with "/").
const landingPages = [
  "/saas-system-architect",
  "/agentic-ai-architect",
  "/full-stack-developer-faisalabad",
];

const latestPost = posts
  .map(modifiedDate)
  .sort()
  .at(-1);

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      // Trailing slash matches the canonical URL Next.js renders for "/".
      url: `${profile.siteUrl}/`,
      lastModified: new Date(`${SITE_UPDATED}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 1,
      images: [`${profile.siteUrl}/usman-hafeez.jpg`],
    },
    ...landingPages.map((path) => ({
      url: `${profile.siteUrl}${path}`,
      lastModified: new Date(`${SITE_UPDATED}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    {
      url: `${profile.siteUrl}/blog`,
      lastModified: new Date(`${latestPost ?? SITE_UPDATED}T00:00:00Z`),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...posts.map((post) => ({
      url: `${profile.siteUrl}/blog/${post.slug}`,
      lastModified: new Date(`${modifiedDate(post)}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
