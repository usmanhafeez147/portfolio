import type { Metadata } from "next";
import { ServiceLanding } from "@/components/ServiceLanding";
import { profile } from "@/data/profile";
import { servicePageGraph } from "@/lib/schema";

const path = "/saas-system-architect";
const name = "SaaS System Architect";
const title = "SaaS System Architect: Multi-Tenant, AWS EKS, Kubernetes";
const description =
  "Usman Hafeez architects multi-tenant SaaS on AWS EKS and Kubernetes: tenant isolation, CI/CD, load testing and 20 to 40% cloud cost reductions.";

const offers = [
  {
    name: "Multi-tenant SaaS architecture",
    text: "Tenant isolation, data model, RBAC and billing boundaries designed up front. I lead the architecture of a no-code website-builder SaaS that builds and deploys each tenant automatically.",
  },
  {
    name: "AWS EKS and Kubernetes platforms",
    text: "Production clusters on AWS EKS with NGINX Ingress, autoscaling and safe upgrades, defined in Terraform. I also work on Google Cloud.",
  },
  {
    name: "Cloud cost optimization",
    text: "Right-sizing, autoscaling and architecture changes that lowered cloud costs by 20 to 40% on the platforms I run, without giving up reliability.",
  },
  {
    name: "CI/CD and release engineering",
    text: "GitHub Actions pipelines with zero-downtime deploys. Moving Teamcube's releases to CI/CD cut production incidents by 75%.",
  },
  {
    name: "Scalability and load testing",
    text: "Capacity planning backed by real load tests. I have load-tested a system at 15,000 to 25,000 concurrent users and about 4,000 to 7,000 requests per second.",
  },
  {
    name: "Microservices and APIs",
    text: "Node.js, NestJS and Python services on PostgreSQL, MySQL, MongoDB and Redis, with real-time features over WebSockets and MQTT where the product needs them.",
  },
];

const faq = [
  {
    q: "What does a SaaS system architect do?",
    a: "Designs how a SaaS product is split into services, how tenants are isolated, where data lives, how it scales and how it is deployed and monitored, then leads the team that builds it.",
  },
  {
    q: "Can you take over an existing SaaS platform?",
    a: "Yes. I regularly step into running platforms, map the architecture, fix the riskiest parts first and move releases onto CI/CD before larger changes.",
  },
  {
    q: "How do you reduce cloud costs?",
    a: "By measuring first, then right-sizing workloads, tuning Kubernetes autoscaling, removing idle resources and fixing the queries and caching that drive the bill. On my platforms this has cut costs by 20 to 40%.",
  },
  {
    q: "Where are you based?",
    a: "Faisalabad, Pakistan (UTC+5). I work remotely with teams worldwide as a full-time architect or on contract.",
  },
];

const jsonLd = servicePageGraph({
  path,
  name,
  title,
  description,
  serviceType: "SaaS system architecture and cloud engineering",
  offers: offers.map((o) => o.name),
  faq,
});

export const metadata: Metadata = {
  title: { absolute: `${title} | ${profile.name}` },
  description,
  keywords: [
    "SaaS System Architect",
    "Multi-tenant SaaS architecture",
    "AWS EKS architect",
    "Kubernetes architect",
    "Cloud cost optimization",
    "SaaS architect for hire",
    "System Architect Pakistan",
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

export default function SaasSystemArchitect() {
  return (
    <ServiceLanding
      path={path}
      jsonLd={jsonLd}
      heading={
        <>
          SaaS System Architect for{" "}
          <span className="gradient-text">multi-tenant platforms</span>
        </>
      }
      intro={
        <p>
          I am {profile.name}, a System Architect and Full-Stack Tech Lead
          with 9+ years of experience. I design multi-tenant SaaS platforms
          on AWS EKS and Kubernetes, lead the teams that build them, and keep
          them fast, reliable and affordable to run.
        </p>
      }
      offersTitle="SaaS architecture, from schema to cluster"
      offers={offers}
      proof={[
        { value: "20-40%", label: "Cloud cost reduction" },
        { value: "75%", label: "Fewer production incidents after CI/CD" },
        { value: "100+", label: "Websites deployed by the Teamcube platform" },
        { value: "25k", label: "Concurrent users in load tests" },
      ]}
      postSlugs={[
        "multi-tenant-saas-aws-eks",
        "load-testing-20000-concurrent-users",
        "kubernetes-1-38-upgrade-checklist",
        "live-gps-tracking-socket-io-redis",
        "deploy-full-stack-app-linux-server-nginx",
        "nextjs-16-cache-components-partial-prefetching",
      ]}
      faqTitle="Working with a SaaS system architect"
      faq={faq}
    />
  );
}
