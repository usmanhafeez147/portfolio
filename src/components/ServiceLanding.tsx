import Link from "next/link";
import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/Section";
import { getPost } from "@/data/posts";
import { profile } from "@/data/profile";

type Item = { name: string; text: string };

const landingPages = [
  { href: "/saas-system-architect", label: "SaaS system architecture" },
  { href: "/agentic-ai-architect", label: "Agentic AI engineering" },
  {
    href: "/full-stack-developer-faisalabad",
    label: "Full-stack developer in Faisalabad",
  },
];

const linkClass =
  "rounded-full border border-line bg-card px-6 py-3 text-sm font-medium transition hover:border-accent hover:text-accent";

export function ServiceLanding({
  path,
  jsonLd,
  heading,
  intro,
  offersTitle,
  offers,
  proof,
  proofNote,
  postSlugs,
  faqTitle,
  faq,
}: {
  path: string;
  jsonLd: Record<string, unknown>;
  heading: ReactNode;
  intro: ReactNode;
  offersTitle: string;
  offers: Item[];
  proof: { value: string; label: string }[];
  proofNote?: ReactNode;
  postSlugs: string[];
  faqTitle: string;
  faq: { q: string; a: string }[];
}) {
  const articles = postSlugs
    .map((s) => getPost(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const others = landingPages.filter((p) => p.href !== path);

  return (
    <>
      <JsonLd data={jsonLd} />
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 sm:px-6">
        <section className="py-12 sm:py-24">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/" className="hover:text-accent">
              {profile.name}
            </Link>
          </nav>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">
            {heading}
          </h1>
          <div className="mt-6 max-w-3xl space-y-4 text-lg leading-8 text-muted">
            {intro}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition hover:opacity-85"
            >
              Email me
            </a>
            <a href={profile.links.linkedin} className={linkClass} rel="noreferrer">
              LinkedIn
            </a>
            <Link href="/#projects" className={linkClass}>
              See my projects
            </Link>
          </div>
        </section>

        <Section id="services" eyebrow="What I do" title={offersTitle}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {offers.map((o) => (
              <li key={o.name} className="rounded-2xl border border-line bg-card p-6">
                <h3 className="text-lg font-semibold">{o.name}</h3>
                <p className="mt-2 leading-7 text-muted">{o.text}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="proof" eyebrow="Track record" title="Results from production systems">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {proof.map((s) => (
              <div key={s.label} className="rounded-2xl border border-line bg-card p-5">
                <dt className="gradient-text text-3xl font-semibold tracking-tight">
                  {s.value}
                </dt>
                <dd className="mt-1 text-sm text-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
          {proofNote && (
            <div className="mt-6 max-w-3xl leading-7 text-muted">{proofNote}</div>
          )}
        </Section>

        {articles.length > 0 && (
          <Section id="writing" eyebrow="Write-ups" title="How I build it, in detail">
            <ul className="grid gap-4 sm:grid-cols-2">
              {articles.map((post) => (
                <li key={post.slug}>
                  <article className="h-full">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block h-full rounded-2xl border border-line p-5 transition-colors hover:border-accent"
                    >
                      <h3 className="font-medium">{post.title}</h3>
                      <p className="mt-2 text-sm text-muted">{post.description}</p>
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section id="faq" eyebrow="FAQ" title={faqTitle}>
          <dl className="space-y-6">
            {faq.map((item) => (
              <div key={item.q}>
                <dt className="text-lg font-medium">{item.q}</dt>
                <dd className="mt-2 leading-7 text-muted">{item.a}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="contact" eyebrow="Contact" title="Tell me what you are building">
          <p className="max-w-2xl leading-7 text-muted">
            Email{" "}
            <a href={`mailto:${profile.email}`} className="text-foreground hover:text-accent">
              {profile.email}
            </a>{" "}
            or message me on{" "}
            <a href={profile.links.linkedin} className="text-foreground hover:text-accent" rel="noreferrer">
              LinkedIn
            </a>
            . I work remotely with teams worldwide from Faisalabad, Pakistan.
          </p>
        </Section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto max-w-5xl px-5 py-8 text-sm text-muted sm:px-6">
          <p>
            {profile.fullName} ({profile.name}), {profile.title}.
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/" className="hover:text-accent">
                Portfolio
              </Link>
            </li>
            {others.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="hover:text-accent">
                  {p.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/blog" className="hover:text-accent">
                Blog
              </Link>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
