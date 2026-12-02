import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { getPost, posts } from "@/data/posts";
import { profile } from "@/data/profile";
import { getPostHtml } from "@/lib/posts";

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
    alternates: { canonical: url },
    authors: [{ name: profile.name, url: profile.siteUrl }],
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      publishedTime: post.published,
      authors: [profile.name],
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.published,
    dateModified: post.published,
    url,
    mainEntityOfPage: url,
    image: `${url}/opengraph-image`,
    keywords: post.keywords.join(", "),
    inLanguage: "en",
    author: {
      "@type": "Person",
      "@id": `${profile.siteUrl}/#person`,
      name: profile.name,
      url: profile.siteUrl,
    },
    publisher: { "@id": `${profile.siteUrl}/#person` },
  };

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-6 sm:py-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Link href="/blog" className="text-sm text-muted hover:text-accent">
          ← All articles
        </Link>
        <article className="mt-6">
          <header>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-4 text-sm text-muted">
              By {profile.name} ·{" "}
              <time dateTime={post.published}>{formatDate(post.published)}</time>
            </p>
          </header>
          <div
            className="article-body mt-10"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </article>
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
