import type { Metadata } from "next";
import { ServiceLanding } from "@/components/ServiceLanding";
import { profile, publications } from "@/data/profile";
import { servicePageGraph } from "@/lib/schema";

const path = "/agentic-ai-architect";
const name = "Agentic AI Architect";
const title = "Agentic AI Architect: LangGraph, LangChain and MCP";
const description =
  "Usman Hafeez designs agentic AI systems for production: LangGraph and LangChain agents, RAG, MCP servers, tracing and guardrails inside real SaaS products.";

const offers = [
  {
    name: "LangGraph and LangChain agents",
    text: "Stateful, multi-step agents with LangGraph and LangChain that call your APIs, keep state between steps and hand off to a human when they should. At Teamcube I added LangChain and LangGraph automation across the Shopiz.io SaaS platform.",
  },
  {
    name: "Model Context Protocol (MCP) servers",
    text: "MCP servers that expose your product's data and actions to AI assistants safely. I built one with 29 tools that lets an assistant query live data from a multi-tenant fleet and passenger transport platform.",
  },
  {
    name: "RAG pipelines",
    text: "Retrieval-augmented generation over your documents and databases, with chunking, embeddings and evaluation tuned for answers people can trust.",
  },
  {
    name: "Tracing, guardrails and evaluation",
    text: "OpenTelemetry GenAI tracing, cost and latency tracking, permission boundaries and tests, so an agent can run in production without surprises.",
  },
  {
    name: "Agent-ready websites and local LLMs",
    text: "WebMCP tools that make a website usable by browser agents, and local models on Ollama for teams that need private or offline inference.",
  },
  {
    name: "Agents inside the stack you already run",
    text: "Agents wired into Node.js, NestJS, Python and FastAPI backends, deployed on AWS EKS and Kubernetes next to the rest of your product.",
  },
];

const faq = [
  {
    q: "What is an agentic AI architect?",
    a: "An engineer who designs how AI agents plan, call tools, keep state and fail safely inside a real product. That covers the agent graph, the tools and data it can reach, how it is traced and tested, and the infrastructure it runs on.",
  },
  {
    q: "Which agent frameworks do you use?",
    a: "Mostly LangGraph and LangChain, plus the OpenAI Agents SDK, with the Model Context Protocol for connecting agents to tools and data. I pick the lightest option that fits the job.",
  },
  {
    q: "Can you add AI agents to an existing SaaS product?",
    a: "Yes. That is most of my AI work: adding agents and MCP servers to platforms that already have users, data and permissions, without rewriting the product around them.",
  },
  {
    q: "Do you work remotely?",
    a: "Yes. I am based in Faisalabad, Pakistan (UTC+5) and work with teams in Europe, the UK, the Gulf and Australia, full-time or on contract.",
  },
];

const jsonLd = servicePageGraph({
  path,
  name,
  title,
  description,
  serviceType: "Agentic AI architecture and engineering",
  offers: offers.map((o) => o.name),
  faq,
});

export const metadata: Metadata = {
  title: { absolute: `${title} | ${profile.name}` },
  description,
  keywords: [
    "Agentic AI Architect",
    "Agentic AI Engineer",
    "LangGraph developer",
    "LangChain developer",
    "MCP server developer",
    "Model Context Protocol",
    "AI agent developer",
    "RAG engineer",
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

export default function AgenticAiArchitect() {
  const paper = publications[0];
  return (
    <ServiceLanding
      path={path}
      jsonLd={jsonLd}
      heading={
        <>
          Agentic AI Architect for{" "}
          <span className="gradient-text">production systems</span>
        </>
      }
      intro={
        <p>
          I am {profile.name}, a System Architect and Full-Stack Tech Lead who
          builds agentic AI that runs inside real products: LangGraph and
          LangChain agents, RAG pipelines and Model Context Protocol (MCP)
          servers, deployed and traced like any other production service.
        </p>
      }
      offersTitle="Agentic AI engineering, end to end"
      offers={offers}
      proof={[
        { value: "29", label: "Tools in my fleet-data MCP server" },
        { value: "9+", label: "Years building production systems" },
        { value: "99.9%", label: "Uptime held across client systems" },
        { value: "100+", label: "Websites deployed by the Teamcube platform" },
      ]}
      proofNote={
        paper && (
          <p>
            I also wrote{" "}
            <a href={paper.url} className="text-foreground hover:text-accent" rel="noreferrer">
              {paper.title}
            </a>{" "}
            ({paper.venue}, {paper.date}).
          </p>
        )
      }
      postSlugs={[
        "langgraph-agents-in-production",
        "mcp-server-ai-assistant-fleet-data",
        "tracing-ai-agents-opentelemetry-genai",
        "guardrails-for-ai-coding-agents",
        "webmcp-make-website-agent-ready",
        "local-llm-for-coding-qwen-ollama",
      ]}
      faqTitle="Working with an agentic AI architect"
      faq={faq}
    />
  );
}
