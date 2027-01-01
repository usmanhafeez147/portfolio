import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorCard } from "@/components/AuthorCard";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { getPost, modifiedDate, posts } from "@/data/posts";
import { profile } from "@/data/profile";
import { getPostHtml } from "@/lib/posts";
import { personRef } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: { absolute: post.seoTitle },
    description: post.description,
    keywords: post.keywords,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": "/feed.xml" },
    },
    authors: [{ name: profile.name, url: profile.siteUrl }],
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      siteName: `${profile.name} Portfolio`,
      publishedTime: post.published,
      modifiedTime: modifiedDate(post),
      authors: [profile.siteUrl],
      section: post.section,
      tags: post.keywords,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const html = await getPostHtml(post.slug);
  const url = `${profile.siteUrl}/blog/${post.slug}`;
  const related = post.related
    .map((s) => getPost(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const modified = modifiedDate(post);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.description,
        datePublished: post.published,
        dateModified: modified,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        image: {
          "@type": "ImageObject",
          url: `${url}/opengraph-image`,
          width: 1200,
          height: 630,
        },
        keywords: post.keywords,
        ...(post.section ? { articleSection: post.section } : {}),
        inLanguage: "en",
        isPartOf: { "@type": "Blog", "@id": `${profile.siteUrl}/blog#blog` },
        author: { ...personRef, name: profile.name, url: profile.siteUrl },
        publisher: personRef,
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: profile.name,
            item: `${profile.siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${profile.siteUrl}/blog`,
          },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-6 sm:py-20">
        <JsonLd data={jsonLd} />
        <Link href="/blog" className="text-sm text-muted hover:text-accent">
          ← All articles
        </Link>
        <article className="mt-6">
          <header>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-4 text-sm text-muted">
              By{" "}
              <a href="#author" className="hover:text-accent">
                {profile.name}
              </a>{" "}
              ·{" "}
              <time dateTime={post.published}>{formatDate(post.published)}</time>
              {modified !== post.published && (
                <>
                  {" "}· Updated{" "}
                  <time dateTime={modified}>{formatDate(modified)}</time>
                </>
              )}
            </p>
          </header>
          <div
            className="article-body mt-10"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </article>
        <AuthorCard section={post.section} />
        {related.length > 0 && (
          <aside
            aria-labelledby="related-heading"
            className="mt-16 border-t border-line pt-10"
          >
            <h2
              id="related-heading"
              className="text-xl font-semibold tracking-tight"
            >
              Related articles
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/blog/${item.slug}`}
                    className="block h-full rounded-2xl border border-line p-5 transition-colors hover:border-accent"
                  >
                    <span className="font-medium">{item.title}</span>
                    <span className="mt-2 block text-sm text-muted">
                      {item.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/blog"
              className="mt-8 inline-block text-sm text-muted hover:text-accent"
            >
              See all articles by {profile.name} →
            </Link>
          </aside>
        )}
      </main>
    </>
  );
}
