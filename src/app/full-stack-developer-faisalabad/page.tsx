import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Section, Tag } from "@/components/Section";
import { posts } from "@/data/posts";
import { experience, profile, skillGroups } from "@/data/profile";
import { JsonLd } from "@/components/JsonLd";
import { personRef } from "@/lib/schema";

const path = "/full-stack-developer-faisalabad";
const url = `${profile.siteUrl}${path}`;
const title = "Full-Stack Developer and System Architect in Faisalabad";
const description =
  "Hire Usman Hafeez, a full-stack developer and system architect in Faisalabad with 9+ years in web apps, Next.js, Node.js, Python, AWS and AI. Remote or local.";

export const metadata: Metadata = {
  title: { absolute: `${title} | ${profile.name}` },
  description,
  keywords: [
    "system architect Faisalabad",
    "full stack developer in Faisalabad",
    "full stack software engineer",
    "full stack software engineer Pakistan",
    "full stack web developer Faisalabad",
    "software engineer Faisalabad",
    "hire full stack developer Pakistan",
    "freelance full stack developer",
    "remote full stack developer",
    "Next.js developer Faisalabad",
    "Node.js developer Pakistan",
    "web developer Faisalabad",
    "software developer Faisalabad",
    "React developer Faisalabad",
    "Python developer Faisalabad",
    "Laravel developer Faisalabad",
    "AWS DevOps engineer Pakistan",
    "AI developer Pakistan",
    "SaaS developer Pakistan",
    "freelance web developer Punjab",
    "hire software engineer Faisalabad",
    "software developer in Faisalabad",
    "software engineer in Faisalabad",
    "full stack developer FSD",
    "software engineer FSD",
    "web developer FSD",
    "website developer in Faisalabad",
    "website development Faisalabad",
    "expert web developer in Faisalabad",
    "app developer in Faisalabad",
    "MERN stack developer Faisalabad",
    "Next.js developer Pakistan",
    "full stack developer Pakistan",
    "full stack developer remote Pakistan",
    "full stack developer Upwork Pakistan",
    "full stack developer faisalabad",
    "full stack software engineer faisalabad",
    "custom software development faisalabad",
    "web developer in faisalabad",
    "web development faisalabad",
    "ecommerce website development faisalabad",
    "web design in faisalabad",
    "website design in faisalabad",
    "mobile app development faisalabad",
    "android app developer faisalabad",
    "node js developer faisalabad",
    "freelancer in faisalabad",
    "full-stack developer upwork pakistan",
  ],
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    url: path,
    title: `${title} | ${profile.name}`,
    description,
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | ${profile.name}`,
    description,
    images: ["/opengraph-image"],
  },
};

const services = [
  {
    name: "SaaS platforms and web apps",
    text: "Multi-tenant SaaS products, customer portals and admin dashboards with Next.js and React, from the first schema to production. I lead the architecture for a platform that serves 100+ client websites from one codebase.",
  },
  {
    name: "APIs and backends",
    text: "REST and real-time APIs with Node.js, NestJS, Express, Python and FastAPI, or Laravel, on MongoDB, MySQL, PostgreSQL and Redis. Clear contracts, authorization that holds up, and queries that stay fast as data grows.",
  },
  {
    name: "Cloud, DevOps and scaling",
    text: "AWS (including EKS), Kubernetes, Docker, Terraform and GitHub Actions. Zero-downtime deploys, monitoring, cost control and load testing; I have load-tested a system at 15,000 to 25,000 concurrent users.",
    href: "/saas-system-architect",
    more: "SaaS system architecture",
  },
  {
    name: "AI agents and RAG",
    text: "AI features inside real products: agents with LangChain and LangGraph, RAG pipelines, MCP servers and the OpenAI Agent SDK, with tracing and guardrails so they are safe to run.",
    href: "/agentic-ai-architect",
    more: "Agentic AI engineering",
  },
  {
    name: "Real-time and IoT",
    text: "Live GPS tracking, Socket.IO and Redis at scale, and device backends over MQTT, including provisioning and reliable message handling.",
  },
];

const faq = [
  {
    q: "Are you available as a full-stack developer for hire?",
    a: "Yes. I am open to full-time remote roles and also take freelance and contract projects as a System Architect and Full-Stack Tech Lead. Email or WhatsApp me with what you are building.",
  },
  {
    q: "Where are you based, and which time zone do you work in?",
    a: "I am based in Faisalabad, Punjab, Pakistan, on Pakistan Standard Time (UTC+5). That overlaps well with working hours in the Gulf and Europe.",
  },
  {
    q: "What does a full-stack software engineer do on your projects?",
    a: "I own the whole path from the database and APIs to the frontend and the cloud it runs on: architecture, code, CI/CD, deployment and monitoring. On larger projects I lead a team of four to six developers.",
  },
  {
    q: "Which tech stack do you use?",
    a: "Mostly TypeScript with Next.js, React, Node.js and NestJS, plus Python and FastAPI where it fits, on MongoDB, MySQL, PostgreSQL and Redis, deployed with Docker and Kubernetes on AWS. I also work with Laravel, Vue and Nuxt.",
  },
  {
    q: "Are you a software developer, a web developer or a full-stack developer?",
    a: "All three, in practice. On my projects I design, build and run the whole product, from the database and APIs to the website or web app your customers use, and I act as the system architect when the product needs one.",
  },
  {
    q: "Do you build websites and online stores for businesses in Faisalabad?",
    a: "Yes. I build company websites, online stores and custom web apps with Next.js and React, fast and set up for Google search from day one. For example, I built a custom-tailoring online store with a 3D garment designer and its own shop admin.",
  },
  {
    q: "Can you build a mobile app?",
    a: "Yes. As an app developer in Faisalabad I build Android and iOS apps from one React Native codebase, with push notifications and the backend they talk to.",
  },
  {
    q: "Which services do you offer in Faisalabad?",
    a: "Web development and website development for businesses, ecommerce website development, custom software development, SaaS products, APIs, and mobile app development for Android and iOS. I work as a React, Next.js, Node.js, Python and Laravel developer, and as a MERN stack developer for teams that use MongoDB, Express, React and Node.",
  },
  {
    q: "Are you a freelancer in Faisalabad?",
    a: "Yes. Alongside my role as a tech lead, I work as a freelancer in Faisalabad for local businesses and for remote clients, as a software engineer, web developer or full-stack developer depending on what the project needs.",
  },
  {
    q: "Should I hire a software house in Faisalabad or an independent developer?",
    a: "Software houses and IT companies in Faisalabad suit large projects that need many people at once. With me you work directly with the engineer who designs and writes your system, with no account managers in between, and I have led teams of four to six developers when a project needs more hands.",
  },
  {
    q: "Can I hire you through Upwork?",
    a: "Yes. You can hire me as a full-stack developer through Upwork, or contract with me directly by email or WhatsApp. Both work for fixed-price and hourly projects.",
  },
  {
    q: "Do you only work with companies in Faisalabad?",
    a: "No. I work with companies in Faisalabad and across Pakistan as well as remote teams abroad, including platforms for clients in the UK and Australia.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${url}#page`,
      url,
      name: `${title} | ${profile.name}`,
      description,
      inLanguage: "en",
      about: { "@id": `${url}#service` },
      author: personRef,
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "Service",
      "@id": `${url}#service`,
      name: "Full-stack software development",
      serviceType: "Full-stack web and software development",
      description,
      provider: personRef,
      areaServed: [
        { "@type": "City", name: "Faisalabad" },
        { "@type": "Country", name: "Pakistan" },
        "Worldwide (remote)",
      ],
      url,
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${profile.siteUrl}/` },
        { "@type": "ListItem", position: 2, name: title, item: url },
      ],
    },
  ],
};

const linkClass =
  "rounded-full border border-line bg-card px-6 py-3 text-sm font-medium transition hover:border-accent hover:text-accent";

export default function FullStackDeveloperFaisalabad() {
  const recent = experience.slice(0, 3);
  const articles = posts.slice(0, 4);

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 sm:px-6">
        <JsonLd data={jsonLd} />
        <section className="py-12 sm:py-24">
          <Link href="/" className="text-sm text-muted hover:text-accent">
            ← {profile.name}
          </Link>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">
            Full-Stack Developer and System Architect in{" "}
            <span className="gradient-text">Faisalabad, Pakistan</span>
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-muted">
            I am {profile.name}, a full-stack software engineer and software
            developer based in Faisalabad (FSD) with more than nine years of
            experience. I build SaaS
            platforms, APIs, cloud infrastructure and AI features end to end,
            and today I work as the System Architect and Full-Stack Tech Lead
            at Teamcube. Companies in Faisalabad, across Pakistan and abroad
            hire me for full-time remote roles and freelance projects.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition hover:opacity-85"
            >
              Email me
            </a>
            <a href={profile.whatsapp} className={linkClass} rel="noreferrer">
              WhatsApp
            </a>
            <a href={profile.links.upwork} className={linkClass} rel="noreferrer">
              Hire on Upwork
            </a>
            <Link href="/#projects" className={linkClass}>
              See my projects
            </Link>
          </div>
        </section>

        <Section
          id="services"
          eyebrow="What I build"
          title="Full-stack software engineering, front to back"
        >
          <p className="mb-6 max-w-3xl leading-7 text-muted">
            Whether you are looking for a web developer in Faisalabad for a
            fast business website, a software engineer for a SaaS product, a
            MERN stack or Next.js developer for a web app, or an app developer
            for Android and iOS, you work with one experienced engineer who
            covers the full stack.
          </p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {services.map((s) => (
              <li
                key={s.name}
                className="rounded-2xl border border-line bg-card p-6"
              >
                <h3 className="text-lg font-semibold">{s.name}</h3>
                <p className="mt-2 leading-7 text-muted">{s.text}</p>
                {"href" in s && s.href && (
                  <Link
                    href={s.href}
                    className="mt-3 inline-block text-sm font-medium text-accent"
                  >
                    {s.more} →
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="stack"
          eyebrow="Tech stack"
          title="The tools I use every day"
        >
          <div className="grid gap-6 sm:grid-cols-2">
            {skillGroups.map((g) => (
              <div key={g.name}>
                <h3 className="font-medium">{g.name}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {g.items.map((item) => (
                    <Tag key={item}>{item}</Tag>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="experience"
          eyebrow="Experience"
          title="Nine years as a full-stack engineer"
        >
          <ul className="space-y-4">
            {recent.map((job) => (
              <li
                key={`${job.company}-${job.period}`}
                className="rounded-2xl border border-line bg-card p-6"
              >
                <p className="font-semibold">
                  {job.role}, {job.company}
                </p>
                <p className="mt-1 text-sm text-muted">{job.period}</p>
              </li>
            ))}
          </ul>
          <Link
            href="/#experience"
            className="mt-6 inline-block text-sm text-muted hover:text-accent"
          >
            Full work history →
          </Link>
        </Section>

        <Section
          id="writing"
          eyebrow="How I work"
          title="Engineering write-ups from real projects"
        >
          <ul className="grid gap-4 sm:grid-cols-2">
            {articles.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="block h-full rounded-2xl border border-line p-5 transition-colors hover:border-accent"
                >
                  <span className="font-medium">{post.title}</span>
                  <span className="mt-2 block text-sm text-muted">
                    {post.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="faq"
          eyebrow="FAQ"
          title="Hiring a full-stack developer in Faisalabad"
        >
          <dl className="space-y-6">
            {faq.map((item) => (
              <div key={item.q}>
                <dt className="text-lg font-medium">{item.q}</dt>
                <dd className="mt-2 leading-7 text-muted">{item.a}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section
          id="contact"
          eyebrow="Contact"
          title="Tell me what you are building"
        >
          <p className="max-w-2xl leading-7 text-muted">
            Email{" "}
            <a href={`mailto:${profile.email}`} className="text-foreground hover:text-accent">
              {profile.email}
            </a>{" "}
            or message me on{" "}
            <a href={profile.whatsapp} className="text-foreground hover:text-accent" rel="noreferrer">
              WhatsApp
            </a>{" "}
            ({profile.phone}).
          </p>
        </Section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto max-w-5xl px-5 py-8 text-sm text-muted sm:px-6">
          {profile.fullName} ({profile.name}), full-stack developer and system
          architect in Faisalabad, Pakistan.{" "}
          <Link href="/" className="hover:text-accent">
            Portfolio
          </Link>
          {" · "}
          <Link href="/saas-system-architect" className="hover:text-accent">
            SaaS architecture
          </Link>
          {" · "}
          <Link href="/agentic-ai-architect" className="hover:text-accent">
            Agentic AI
          </Link>
        </div>
      </footer>
    </>
  );
}
