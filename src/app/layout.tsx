import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { certifications, education, profile } from "@/data/profile";
import "./globals.css";

const title = `${profile.name} | Full-Stack Software Engineer, Faisalabad`;
const description =
  "Usman Hafeez, full-stack software engineer and developer in Faisalabad, Pakistan: 9+ years in Next.js, Node.js, Python, AWS and AI agents. Remote or local.";

const longDescription =
  "Usman Hafeez is a full-stack software engineer, System Architect and Full-Stack Tech Lead in Faisalabad, Pakistan, with 9+ years of experience building multi-tenant SaaS platforms, cloud infrastructure on AWS EKS and Kubernetes, and AI agents and RAG pipelines with Node.js, NestJS, Next.js, React, Python, LangChain and LangGraph.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  applicationName: `${profile.name} Portfolio`,
  authors: [{ name: profile.name, url: profile.siteUrl }],
  creator: profile.name,
  publisher: profile.name,
  category: "technology",
  keywords: [
    "Usman Hafeez",
    "Usman Abdul Hafeez",
    "usmanhafeez147",
    "System Architect",
    "Full-Stack Tech Lead",
    "Full-Stack Developer",
    "Senior Full-Stack Engineer",
    "Full-Stack Developer Pakistan",
    "Full-Stack Developer in Faisalabad",
    "Full-Stack Software Engineer",
    "Full-Stack Software Engineer Pakistan",
    "Software Engineer Faisalabad",
    "Remote Full-Stack Developer",
    "Hire Full-Stack Developer",
    "Freelance Full-Stack Developer",
    "Next.js developer",
    "Node.js developer",
    "NestJS developer",
    "React developer",
    "TypeScript developer",
    "Python developer",
    "FastAPI",
    "MERN stack",
    "MongoDB",
    "MySQL",
    "Redis",
    "AWS architect",
    "AWS EKS",
    "Kubernetes",
    "Docker",
    "Terraform",
    "CI/CD",
    "DevOps engineer",
    "Cloud architect",
    "Multi-tenant SaaS",
    "SaaS development",
    "Microservices architecture",
    "AI engineer",
    "AI agents",
    "RAG",
    "LangChain",
    "LangGraph",
    "MCP server",
    "n8n automation",
    "MQTT and IoT",
    "Usman Hafeez developer",
    "Usman Hafeez software engineer",
    "Usman Hafeez Faisalabad",
    "Software Architect Pakistan",
    "Tech Lead Pakistan",
    "Remote Software Engineer Pakistan",
    "Web Developer Faisalabad",
    "Full-Stack Developer Punjab",
    "Backend Developer Pakistan",
    "Express.js developer",
    "Laravel developer",
    "PHP developer",
    "Vue.js and Nuxt developer",
    "PostgreSQL",
    "Nginx",
    "Google Cloud Platform",
    "GitHub Actions",
    "Firebase Auth",
    "WebSockets and Socket.IO",
    "Real-time GPS tracking",
    "Fleet management software",
    "API development",
    "System design",
    "OpenAI Agents SDK",
    "Ollama and local LLMs",
    "Telegram bot developer",
    "Zendesk integration",
    "C++ Linux developer",
    "IoT developer",
    "Faisalabad",
    "Pakistan",
    "full stack developer pakistan",
    "hire full stack developer pakistan",
    "full stack developer remote pakistan",
    "freelance web developer pakistan",
    "freelance full stack developer pakistan",
    "mern stack developer pakistan",
    "hire react developers in pakistan",
    "next.js developer pakistan",
    "devops engineer pakistan",
    "aws devops engineer pakistan",
    "ai developer pakistan",
    "pakistani ai developer",
    "saas developer pakistan",
    "hire full stack developer",
    "hiring full stack developer remote",
    "hire nextjs developers",
    "hire aws devops engineer",
    "ai agent developer for hire",
    "langgraph developer",
    "mcp server developer",
    "saas developer",
    "multi-tenant saas developer",
    "next js developer portfolio",
  ],
  alternates: { canonical: "/" },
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
      "@id": `${profile.siteUrl}/#person`,
      name: profile.name,
      alternateName: profile.alternateNames,
      givenName: "Usman",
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
        caption: "Usman Hafeez (Usman Abdul Hafeez), System Architect and Full-Stack Tech Lead",
      },
      description: longDescription,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Faisalabad",
        addressCountry: "PK",
      },
      alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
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
      "@id": `${profile.siteUrl}/#website`,
      url: profile.siteUrl,
      name: `${profile.name} Portfolio`,
      inLanguage: "en",
      publisher: { "@id": `${profile.siteUrl}/#person` },
    },
    {
      "@type": "ProfilePage",
      url: profile.siteUrl,
      name: title,
      mainEntity: { "@id": `${profile.siteUrl}/#person` },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  );
}
