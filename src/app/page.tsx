import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";
import { posts } from "@/data/posts";
import { Section, Tag } from "@/components/Section";
import { JsonLd } from "@/components/JsonLd";
import { ids, personRef } from "@/lib/schema";
import {
  certifications,
  education,
  experience,
  profile,
  projects,
  publications,
  SITE_UPDATED,
  skillGroups,
  stats,
} from "@/data/profile";

const pageTitle = `${profile.fullName} (${profile.name}) | System Architect & Tech Lead`;

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  alternates: { canonical: "/" },
};

// ProfilePage lives only here, so Google reads the homepage (and no other
// URL) as the official profile page for the Person entity.
const profileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": ids.profilePage,
  url: `${profile.siteUrl}/`,
  name: pageTitle,
  inLanguage: "en",
  isPartOf: { "@id": ids.website },
  mainEntity: personRef,
  dateModified: SITE_UPDATED,
};

const services = [
  {
    href: "/saas-system-architect",
    title: "SaaS system architecture",
    text: "Multi-tenant SaaS on AWS EKS and Kubernetes, CI/CD and cloud cost reduction.",
  },
  {
    href: "/agentic-ai-architect",
    title: "Agentic AI engineering",
    text: "LangGraph and LangChain agents, RAG and MCP servers wired into real products.",
  },
  {
    href: "/full-stack-developer-faisalabad",
    title: "Full-stack development in Faisalabad",
    text: "Web apps, APIs and SaaS builds for teams in Faisalabad, Pakistan and abroad.",
  },
];

const linkClass =
  "rounded-full border border-line bg-card px-6 py-3 text-sm font-medium transition hover:border-accent hover:text-accent";

export default function Home() {
  return (
    <>
      <JsonLd data={profileJsonLd} />
      <Header />
      <main id="top" className="mx-auto w-full max-w-5xl flex-1 px-5 sm:px-6">
        <section className="py-12 sm:py-28">
          <div className="flex flex-col-reverse gap-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-1.5 text-sm text-muted">
                <span
                  className="h-2 w-2 rounded-full bg-accent"
                  aria-hidden="true"
                />
                Open to full-time remote roles
              </p>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight min-[400px]:text-5xl sm:text-7xl">
                Hi, I am{" "}
                <span className="gradient-text">{profile.fullName}</span>
              </h1>
              <p className="mt-5 text-xl font-medium sm:text-2xl">
                {profile.name}, {profile.title}
              </p>
              <p className="mt-1 text-muted">
                <Link
                  href="/full-stack-developer-faisalabad"
                  className="underline-offset-4 hover:text-accent hover:underline"
                >
                  Full-stack software engineer in {profile.location}
                </Link>
              </p>
            </div>
            <Image
              src="/usman-hafeez.jpg"
              alt={`${profile.fullName} - ${profile.title}`}
              width={400}
              height={400}
              priority
              className="h-40 w-40 shrink-0 rounded-full border-2 border-line object-cover object-[45%_30%] shadow-lg sm:h-56 sm:w-56"
            />
          </div>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-muted">
            {profile.tagline} Over 9+ years I have led multi-tenant SaaS on
            AWS EKS, cut cloud costs by 20 to 40%, and built agentic AI with
            LangGraph and MCP.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition hover:opacity-85"
            >
              Get in touch
            </a>
            <a href="#projects" className={linkClass}>
              View projects
            </a>
            <a
              href={profile.links.github}
              className={linkClass}
              rel="noreferrer"
            >
              GitHub
            </a>
            <a
              href={profile.links.linkedin}
              className={linkClass}
              rel="noreferrer"
            >
              LinkedIn
            </a>
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-3 sm:mt-16 sm:grid-cols-4 sm:gap-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-line bg-card p-5"
              >
                <dt className="gradient-text text-3xl font-semibold tracking-tight">
                  {s.value}
                </dt>
                <dd className="mt-1 text-sm text-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Section id="services" eyebrow="Services" title="What I can build for you">
          <ul className="grid gap-6 sm:grid-cols-3">
            {services.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="card block h-full rounded-2xl border border-line bg-card p-6 transition hover:border-accent"
                >
                  <h3 className="font-semibold">{s.title}</h3>
                  <p className="mt-2 leading-7 text-muted">{s.text}</p>
                  <span className="mt-4 inline-block text-sm font-medium text-accent">
                    Learn more →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="about"
          eyebrow="About"
          title="Full-stack architecture that stays up"
        >
          <div className="max-w-3xl space-y-5 text-lg leading-8 text-muted">
            {profile.summary.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Section>

        <Section id="skills" eyebrow="Skills" title="Full-stack, cloud and AI skills">
          <div className="grid gap-6 sm:grid-cols-2">
            {skillGroups.map((g) => (
              <div
                key={g.name}
                className="card rounded-2xl border border-line bg-card p-6"
              >
                <h3 className="font-semibold">{g.name}</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {g.items.map((item) => (
                    <li key={item}>
                      <Tag>{item}</Tag>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="experience"
          eyebrow="Experience"
          title="Full-stack and DevOps experience"
        >
          <ol className="space-y-10">
            {experience.map((job) => (
              <li
                key={job.company}
                className="grid gap-4 border-l-2 border-accent/40 pl-6 sm:grid-cols-[14rem_1fr] sm:gap-8"
              >
                <div>
                  <p className="text-sm text-muted">{job.period}</p>
                  <p className="mt-1 font-semibold">{job.company}</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{job.role}</h3>
                  <p className="mt-2 text-muted">{job.summary}</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-muted marker:text-accent">
                    {job.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="projects" eyebrow="Projects" title="SaaS, game, IoT and AI projects">
          <div className="grid gap-6 sm:grid-cols-2">
            {projects.map((p) => (
              <article
                key={p.name}
                className="flex flex-col card rounded-2xl border border-line bg-card p-6"
              >
                <h3 className="text-lg font-semibold">
                  {"url" in p && p.url ? (
                    <a href={p.url} className="hover:text-accent">
                      {p.name} ↗
                    </a>
                  ) : (
                    p.name
                  )}
                </h3>
                <p className="mt-3 flex-1 leading-7 text-muted">{p.blurb}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <li key={t}>
                      <Tag>{t}</Tag>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Section>

        <Section
          id="certifications"
          eyebrow="Certifications"
          title="Certifications and education"
        >
          <div className="grid gap-6 sm:grid-cols-2">
            {certifications.map((c) => (
              <a
                key={c.name}
                href={c.url}
                rel="noreferrer"
                className="card rounded-2xl border border-line bg-card p-6"
              >
                <p className="text-sm text-muted">{c.issuer}</p>
                <h3 className="mt-1 text-lg font-semibold">{c.name}</h3>
                <p className="mt-3 text-sm text-muted">Issued {c.issued}</p>
                <p className="mt-4 text-sm font-medium text-accent">
                  View certificate
                </p>
              </a>
            ))}
            <div className="card rounded-2xl border border-line bg-card p-6">
              <p className="text-sm text-muted">{education.period}</p>
              <h3 className="mt-1 text-lg font-semibold">{education.degree}</h3>
              <p className="mt-3 text-muted">{education.school}</p>
            </div>
          </div>
        </Section>

        <Section id="writing" eyebrow="Writing" title="Articles and publications">
          <span id="publications" className="block scroll-mt-24" aria-hidden="true" />
          <div className="grid gap-6">
            {publications.map((p) => (
              <a
                key={p.doi}
                href={p.url}
                rel="noreferrer"
                className="card rounded-2xl border border-accent/40 bg-card p-6"
              >
                <p className="text-sm text-muted">
                  Publication · {p.venue} · {p.date}
                </p>
                <h3 className="mt-1 text-lg font-semibold">{p.title}</h3>
                <p className="mt-3 text-muted">{p.summary}</p>
                <p className="mt-4 text-sm font-medium text-accent">
                  DOI: {p.doi}
                </p>
              </a>
            ))}
            {posts.slice(0, 4).map((post, i) => (
              <Link
                key={post.slug}
                id={i === 0 ? "articles" : undefined}
                href={`/blog/${post.slug}`}
                className="card scroll-mt-24 rounded-2xl border border-line bg-card p-6"
              >
                <p className="text-sm text-muted">
                  Article ·{" "}
                  <time dateTime={post.published}>
                    {new Date(`${post.published}T00:00:00Z`).toLocaleDateString(
                      "en-GB",
                      { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
                    )}
                  </time>
                </p>
                <h3 className="mt-1 text-lg font-semibold">{post.title}</h3>
                <p className="mt-3 text-muted">{post.description}</p>
              </Link>
            ))}
          </div>
          {posts.length > 4 && (
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {posts.slice(4).map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-muted underline-offset-4 hover:text-accent hover:underline"
                  >
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/blog"
            className="mt-6 inline-block text-sm font-medium text-accent"
          >
            All {posts.length} articles →
          </Link>
        </Section>

        <Section id="contact" eyebrow="Contact" title="Hire a remote full-stack developer from Pakistan">
          <p className="max-w-2xl text-lg leading-8 text-muted">
            I am open to full-time remote roles as a tech lead, software
            architect or senior full-stack engineer, and I can work UK hours. I also take on contract work for
            SaaS builds, codebase takeovers, cloud migrations and AI features.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <a
              href={`mailto:${profile.email}`}
              className="card rounded-2xl border border-line bg-card p-6"
            >
              <p className="text-sm text-muted">Email</p>
              <p className="mt-1 break-all font-semibold">{profile.email}</p>
            </a>
            <div className="card rounded-2xl border border-line bg-card p-6">
              <p className="text-sm text-muted">Phone / WhatsApp</p>
              <p className="mt-1 font-semibold">{profile.phone}</p>
              <div className="mt-3 flex gap-4 text-sm font-medium text-accent">
                <a
                  href={`tel:${profile.phoneE164}`}
                  className="hover:underline"
                >
                  Call
                </a>
                <a
                  href={profile.whatsapp}
                  rel="noreferrer"
                  className="hover:underline"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={profile.links.linkedin}
              className={linkClass}
              rel="noreferrer"
            >
              Message on LinkedIn
            </a>
            <a
              href={profile.links.github}
              className={linkClass}
              rel="noreferrer"
            >
              GitHub
            </a>
            <a
              href={profile.links.upwork}
              className={linkClass}
              rel="noreferrer"
            >
              Upwork
            </a>
          </div>
        </Section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto max-w-5xl px-5 py-8 text-sm text-muted sm:px-6">
          {profile.fullName} ({profile.name}), {profile.title}.{" "}
          <Link href="/saas-system-architect" className="hover:text-accent">
            SaaS architecture
          </Link>
          {" · "}
          <Link href="/agentic-ai-architect" className="hover:text-accent">
            Agentic AI
          </Link>
          {" · "}
          <Link
            href="/full-stack-developer-faisalabad"
            className="hover:text-accent"
          >
            Full-stack developer in Faisalabad
          </Link>
          . I also run{" "}
          <a href="https://thewebsters.tech" className="hover:text-accent">
            Websters Tech
          </a>{" "}
          and{" "}
          <a
            href="https://seamline.thewebsters.tech"
            className="hover:text-accent"
          >
            Seamline
          </a>
          .
        </div>
      </footer>
    </>
  );
}
