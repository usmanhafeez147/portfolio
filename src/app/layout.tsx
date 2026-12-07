import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { certifications, education, profile } from "@/data/profile";
import { JsonLd } from "@/components/JsonLd";
import { ids } from "@/lib/schema";
import "./globals.css";

const title = `${profile.fullName} (${profile.name}) | System Architect & Tech Lead`;
const description =
  "Usman Abdul Hafeez (Usman Hafeez) is a System Architect and Full-Stack Tech Lead: 9+ years in multi-tenant SaaS, AWS EKS, Kubernetes and agentic AI.";

const longDescription =
  "Usman Abdul Hafeez, known as Usman Hafeez (usmanhafeez147), is a System Architect and Full-Stack Tech Lead based in Faisalabad, Pakistan, with 9+ years of experience building multi-tenant SaaS platforms, cloud infrastructure on AWS EKS and Kubernetes, and agentic AI systems with LangChain, LangGraph and the Model Context Protocol.";

// Site-wide defaults. Each page sets its own canonical, so nothing here
// is inherited by routes (or 404s) that should not point at the homepage.
export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  applicationName: `${profile.name} Portfolio`,
  authors: [{ name: profile.fullName, url: profile.siteUrl }],
  creator: profile.fullName,
  publisher: profile.fullName,
  category: "technology",
  keywords: [
    "Usman Abdul Hafeez",
    "Usman Hafeez",
    "usmanhafeez147",
    "System Architect",
    "Full-Stack Tech Lead",
    "Agentic AI Engineer",
    "Agentic AI Architect",
    "SaaS System Architect",
    "Multi-tenant SaaS architecture",
    "AWS EKS",
    "Kubernetes",
    "LangChain",
    "LangGraph",
    "Model Context Protocol",
    "Next.js",
    "Node.js",
    "TypeScript",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: profile.siteUrl,
    title,
    description: longDescription,
    siteName: `${profile.name} Portfolio`,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: longDescription,
  },
  formatDetection: { email: false, address: false, telephone: false },
  verification: { google: "hQZ4at7WEwriKIefuwGMhGl11Z4948QcM2btSM-bEjU" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#070b14" },
  ],
  colorScheme: "light dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": ids.person,
      name: profile.name,
      alternateName: profile.alternateNames,
      givenName: "Usman",
      additionalName: "Abdul",
      familyName: "Hafeez",
      url: profile.siteUrl,
      jobTitle: profile.title,
      hasOccupation: {
        "@type": "Occupation",
        name: "Full-Stack Software Engineer",
        alternateName: ["Full-Stack Developer", "Full-Stack Web Developer"],
        occupationLocation: { "@type": "City", name: "Faisalabad, Pakistan" },
        skills:
          "Next.js, React, Node.js, NestJS, Python, FastAPI, MongoDB, MySQL, PostgreSQL, Redis, AWS, Kubernetes, Docker, AI agents",
      },
      email: profile.email,
      worksFor: {
        "@type": "Organization",
        "@id": ids.teamcube,
        name: "Teamcube",
        url: "https://teamcube.io",
      },
      telephone: profile.phoneE164,
      image: {
        "@type": "ImageObject",
        url: `${profile.siteUrl}/usman-hafeez.jpg`,
        contentUrl: `${profile.siteUrl}/usman-hafeez.jpg`,
        width: 400,
        height: 400,
        caption: "Usman Abdul Hafeez (Usman Hafeez), System Architect and Full-Stack Tech Lead",
      },
      description: longDescription,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Faisalabad",
        addressCountry: "PK",
      },
      // Past employers go in alumniOf; worksFor holds only the current one.
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: education.school },
        { "@type": "Organization", name: "DevStrings", url: "https://devstrings.com" },
        { "@type": "Organization", name: "Dot Kreativ" },
      ],
      knowsAbout: [
        "Full-stack development",
        "System architecture",
        "Multi-tenant SaaS architecture",
        "Microservices",
        "TypeScript",
        "Next.js",
        "React",
        "Vue.js",
        "Node.js",
        "NestJS",
        "Express",
        "Python",
        "FastAPI",
        "Laravel",
        "MongoDB",
        "MySQL",
        "PostgreSQL",
        "Redis",
        "AWS",
        "Amazon EKS",
        "Google Cloud Platform",
        "Kubernetes",
        "Docker",
        "Terraform",
        "CI/CD",
        "DevOps",
        "MQTT",
        "Internet of Things",
        "Agentic AI",
        "AI agents",
        "Retrieval-augmented generation",
        "LangChain",
        "LangGraph",
        "Model Context Protocol",
        "OpenAI Agents SDK",
        "Ollama",
        "Local large language models",
        "n8n",
        "Nuxt",
        "Tailwind CSS",
        "Nginx",
        "GitHub Actions",
        "Firebase Authentication",
        "WebSockets",
        "Socket.IO",
        "Real-time GPS tracking",
        "Telegram Bot API",
        "Zendesk",
        "C++",
        "CMake",
        "Technical SEO",
      ],
      hasCredential: certifications.map((c) => ({
        "@type": "EducationalOccupationalCredential",
        name: `${c.issuer} ${c.name} Certification`,
        credentialCategory: "certificate",
        url: c.url,
        recognizedBy: { "@type": "Organization", name: c.issuer },
      })),
      sameAs: [
        profile.links.github,
        profile.links.linkedin,
        profile.links.stackoverflow,
        profile.links.freecodecamp,
        profile.links.upwork,
        profile.links.fiverr,
        profile.links.devto,
        profile.links.hashnode,
        profile.links.medium,
        profile.links.blogger,
      ],
    },
    {
      "@type": "WebSite",
      "@id": ids.website,
      url: profile.siteUrl,
      name: `${profile.name} Portfolio`,
      alternateName: [profile.fullName, profile.handle],
      inLanguage: "en",
      publisher: { "@id": ids.person },
    },
  ],
};

const gaId = process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <JsonLd data={jsonLd} />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  );
}
