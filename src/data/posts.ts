export type Post = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  published: string;
  /** Last meaningful content change (YYYY-MM-DD); defaults to `published`. */
  updated?: string;
  /** Topic the article belongs to (Open Graph article:section). */
  section?: string;
  keywords: string[];
  /** Slugs of related posts, shown under the article. */
  related: string[];
};

export const posts: Post[] = [
  {
    slug: "how-online-multiplayer-games-stay-in-sync",
    title: "How Online Multiplayer Games Stay in Sync",
    seoTitle: "Multiplayer Netcode Explained, with Diagrams | Usman Hafeez",
    description:
      "Client-side prediction, reconciliation, interpolation, lag compensation, lockstep and rollback explained with diagrams and code, and how to choose between them.",
    published: "2027-01-01",
    section: "Game development",
    related: ["turn-based-multiplayer-lost-messages-smooth-aim", "how-game-streaming-works"],
    keywords: [
      "multiplayer netcode",
      "client-side prediction",
      "server reconciliation",
      "entity interpolation",
      "lag compensation",
      "rollback netcode",
      "deterministic lockstep",
      "WebSocket vs WebRTC vs WebTransport",
    ],
  },
  {
    slug: "turn-based-multiplayer-lost-messages-smooth-aim",
    title: "Idempotent Moves and Smooth Aiming in a Turn-Based Multiplayer Game",
    seoTitle: "Turn-Based Multiplayer: Idempotent Moves | Usman Hafeez",
    description:
      "How an online snooker game makes a move count exactly once over a failing connection, and draws the opponent's aim evenly at 60 and 120 Hz. With fault tests.",
    published: "2027-01-01",
    section: "Game development",
    related: ["how-online-multiplayer-games-stay-in-sync", "snooker-ai-opponent-online-multiplayer"],
    keywords: [
      "turn-based multiplayer",
      "idempotency key",
      "exactly-once processing",
      "optimistic concurrency",
      "Socket.IO retry",
      "interpolation",
      "Node.js game server",
      "Snooker Nova",
    ],
  },
  {
    slug: "how-game-streaming-works",
    title: "How Game Streaming Works: Cloud Gaming, Live Broadcasts and Event Streams",
    seoTitle: "How Game Streaming Works, with Diagrams | Usman Hafeez",
    description:
      "Cloud gaming, live broadcasts and in-game spectating compared: where the delay comes from, what each viewer costs, and why events can need far less data.",
    published: "2027-01-01",
    section: "Game development",
    related: ["how-online-multiplayer-games-stay-in-sync", "turn-based-multiplayer-lost-messages-smooth-aim"],
    keywords: [
      "game streaming",
      "cloud gaming latency",
      "low-latency HLS",
      "WebRTC vs HLS",
      "spectator mode",
      "event streaming",
      "live streaming architecture",
      "game replays",
    ],
  },
  {
    slug: "snooker-ball-physics-javascript",
    title: "Writing Snooker Ball Physics from Scratch in JavaScript",
    seoTitle: "Snooker Physics in JavaScript from Scratch | Usman Hafeez",
    description:
      "How I wrote snooker ball physics in JavaScript for a mobile game: sliding and rolling, screw and side, cushion impacts, pocket jaws and a deterministic step.",
    published: "2026-12-16",
    updated: "2027-01-02",
    section: "Game development",
    related: ["snooker-rules-engine-server-and-app", "snooker-ai-opponent-online-multiplayer"],
    keywords: [
      "snooker physics",
      "billiards physics engine",
      "JavaScript physics",
      "ball spin simulation",
      "cushion collision model",
      "React Native game",
      "three.js",
      "Snooker Nova",
    ],
  },
  {
    slug: "snooker-rules-engine-server-and-app",
    title: "One Snooker Rules Engine for the Server and the App",
    seoTitle: "Snooker Scoring Rules Engine in JavaScript | Usman Hafeez",
    description:
      "A pure-function snooker rules engine that scores club frames on a Node.js server and referees a mobile game: fouls, penalties, Century and offline undo.",
    published: "2026-12-16",
    section: "Software architecture",
    related: ["snooker-ball-physics-javascript", "snookerapp-digital-scoreboard-for-snooker-clubs"],
    keywords: [
      "snooker rules engine",
      "snooker scoring rules",
      "snooker foul rules",
      "pure functions",
      "offline first",
      "undo redo queue",
      "Node.js",
      "Snooker Nova",
    ],
  },
  {
    slug: "snooker-ai-opponent-online-multiplayer",
    title: "A Snooker Computer Opponent and Online Frames Without a Game Server",
    seoTitle: "Snooker AI Opponent and Online Multiplayer | Usman Hafeez",
    description:
      "How a snooker computer player picks pots, position and safety by simulating shots, and how two phones play online frames with no physics server.",
    published: "2026-12-16",
    section: "Game development",
    related: ["snooker-ball-physics-javascript", "live-gps-tracking-socket-io-redis"],
    keywords: [
      "snooker AI",
      "game AI opponent",
      "ghost ball method",
      "turn-based multiplayer",
      "Socket.IO",
      "optimistic concurrency",
      "deterministic simulation",
      "Snooker Nova",
    ],
  },
  {
    slug: "track-brand-visibility-chatgpt-gemini-claude-perplexity",
    title: "Tracking How ChatGPT, Gemini, Claude and Perplexity Talk About Your Brand",
    seoTitle: "Track Brand Visibility in ChatGPT and Gemini | Usman Hafeez",
    description:
      "How I built AI search visibility tracking: asking ChatGPT, Gemini, Claude and Perplexity with web search, then reading mentions, place, citations and sentiment.",
    published: "2026-12-16",
    section: "AI and search",
    related: ["keyword-research-dataforseo-caching-plan-limits", "webmcp-make-website-agent-ready"],
    keywords: [
      "AI search visibility",
      "brand visibility in ChatGPT",
      "generative engine optimization",
      "AI share of voice",
      "LLM citations",
      "Perplexity Sonar API",
      "OpenAI web search",
      "Gemini grounding",
    ],
  },
  {
    slug: "keyword-research-dataforseo-caching-plan-limits",
    title:
      "Building Keyword Research on DataForSEO: Caching Paid API Calls and Enforcing Plan Limits",
    seoTitle: "Keyword Research API with DataForSEO | Usman Hafeez",
    description:
      "Building keyword research on the DataForSEO API: volume, difficulty and intent, a week-long cache shared across tenants, and atomic plan limits.",
    published: "2026-12-16",
    section: "SEO",
    related: ["track-brand-visibility-chatgpt-gemini-claude-perplexity", "multi-tenant-saas-aws-eks"],
    keywords: [
      "DataForSEO API",
      "keyword research tool",
      "search volume API",
      "API caching",
      "SaaS usage limits",
      "MongoDB atomic update",
      "multi-tenant SaaS",
      "Node.js",
    ],
  },
  {
    slug: "mcp-connector-saas-propose-dont-act",
    title: "An MCP Connector for a SaaS That Proposes but Never Acts",
    seoTitle: "Safe MCP Connector for a SaaS Product | Usman Hafeez",
    description:
      "An MCP connector that lets AI assistants read a SaaS workspace and propose campaigns but never send: hashed keys, untrusted-text tags and human approval.",
    published: "2026-12-16",
    section: "AI agents",
    related: ["mcp-server-ai-assistant-fleet-data", "guardrails-for-ai-coding-agents"],
    keywords: [
      "MCP server",
      "MCP connector",
      "Model Context Protocol",
      "prompt injection",
      "human in the loop",
      "AI agent security",
      "JSON-RPC",
      "SaaS API keys",
    ],
  },
  {
    slug: "snookerapp-digital-scoreboard-for-snooker-clubs",
    title: "Building SnookerApp: Why Snooker Clubs Need a Digital Scoreboard and Back Office",
    seoTitle: "SnookerApp: Snooker Scoring and Club App | Usman Hafeez",
    description:
      "Why snooker clubs in Pakistan need software, and how SnookerApp scores every shot by the rules, runs tables, members and tournaments, and keeps results fair.",
    published: "2026-12-14",
    updated: "2027-01-02",
    related: ["snooker-rules-engine-server-and-app", "snooker-ball-physics-javascript"],
    keywords: [
      "snooker scoring app",
      "snooker club management software",
      "snooker scoreboard",
      "snooker tournament software",
      "snooker app Pakistan",
      "cue sports platform",
      "SnookerApp",
    ],
  },
  {
    slug: "time-space-complexity-asymptotic-notations",
    title: "Analyzing Algorithm Efficiency: Time Complexity, Space Complexity",
    seoTitle: "Time and Space Complexity, Big O Explained | Usman Hafeez",
    description:
      "Find the time and space complexity of any algorithm: Big O, Omega and Theta, loops, recurrences, the Master Theorem and amortized analysis, with examples.",
    published: "2026-12-07",
    related: ["load-testing-20000-concurrent-users", "multi-tenant-saas-aws-eks"],
    keywords: [
      "time complexity",
      "space complexity",
      "asymptotic notation",
      "Big O notation",
      "Big Theta",
      "Big Omega",
      "Master Theorem",
      "amortized analysis",
    ],
  },
  {
    slug: "webmcp-make-website-agent-ready",
    title: "WebMCP: How to Make Your Website Usable by AI Agents",
    seoTitle: "WebMCP Tutorial: Make Your Site Agent-Ready | Usman Hafeez",
    description:
      "A practical WebMCP guide: the declarative form API, registerTool with document.modelContext, a Next.js hook, security rules and how to test tools in Chrome.",
    published: "2026-12-06",
    related: ["mcp-server-ai-assistant-fleet-data", "guardrails-for-ai-coding-agents"],
    keywords: [
      "WebMCP",
      "WebMCP tutorial",
      "document.modelContext",
      "registerTool",
      "agent-ready website",
      "AI agents browser",
      "Model Context Protocol",
      "Chrome origin trial",
    ],
  },
  {
    slug: "kubernetes-1-38-upgrade-checklist",
    title: "Kubernetes 1.38 Upgrade Checklist: What to Check Before You Upgrade",
    seoTitle: "Kubernetes 1.38 Upgrade Checklist | Usman Hafeez",
    description:
      "What to check before upgrading to Kubernetes 1.38: LimitedSwap, removed feature gates and kubectl variables, cgroup v2, containerd 2.x and an upgrade order.",
    published: "2026-12-06",
    updated: "2027-01-02",
    related: ["multi-tenant-saas-aws-eks", "load-testing-20000-concurrent-users"],
    keywords: [
      "Kubernetes 1.38",
      "Kubernetes 1.38 breaking changes",
      "Kubernetes upgrade checklist",
      "kubelet cgroup driver",
      "LimitedSwap",
      "containerd 2",
      "cgroup v2",
      "EKS upgrade",
    ],
  },
  {
    slug: "local-llm-for-coding-qwen-ollama",
    title: "Which Local LLM for Coding on 8, 16 or 32 GB of RAM? Qwen2.5-Coder vs Qwen3-Coder on Ollama",
    seoTitle: "Local LLM for Coding on 8, 16 or 32 GB RAM | Usman Hafeez",
    description:
      "Which Qwen coding model to run in Ollama on 8, 16 or 32 GB of RAM, with speeds measured on a 16 GB MacBook Air and the setup mistakes that slow models down.",
    published: "2026-12-04",
    updated: "2026-12-31",
    related: ["guardrails-for-ai-coding-agents", "langgraph-agents-in-production"],
    keywords: [
      "local LLM for coding",
      "Ollama",
      "Qwen2.5-Coder",
      "Qwen3-Coder",
      "Ollama benchmark",
      "tokens per second",
      "n8n AI agent",
      "Apple Silicon LLM",
      "local LLM 8GB RAM",
      "local LLM 16GB RAM",
    ],
  },
  {
    slug: "deploy-full-stack-app-linux-server-nginx",
    title:
      "Deploying a Full-Stack App on One Linux Server: Databases, Node Backends, Frontends and Nginx",
    seoTitle: "Deploy a Full-Stack App on Ubuntu with Nginx | Usman Hafeez",
    description:
      "Deploy MySQL, MongoDB or PostgreSQL, a Node, Express or NestJS API and a React, Vue, Angular or Next.js frontend on one Ubuntu server with Nginx and HTTPS.",
    published: "2026-12-03",
    related: ["nextjs-cpanel-shared-hosting-swc-build-fails", "load-testing-20000-concurrent-users"],
    keywords: [
      "full stack deployment",
      "deploy Node.js Ubuntu",
      "Nginx reverse proxy",
      "PM2",
      "Certbot",
      "MongoDB MySQL PostgreSQL",
      "NestJS Express deployment",
      "React Angular Vue deployment",
    ],
  },
  {
    slug: "langgraph-agents-in-production",
    title: "Running LangGraph Agents in Production",
    seoTitle: "Running LangGraph Agents in Production | Usman Hafeez",
    description:
      "Production patterns for LangGraph agents: Postgres checkpointers, durability modes, idempotent side effects, retries, interrupts, tracing and evals.",
    published: "2026-12-03",
    related: ["tracing-ai-agents-opentelemetry-genai", "guardrails-for-ai-coding-agents"],
    keywords: [
      "LangGraph",
      "LangGraph production",
      "AI agents",
      "durable execution",
      "checkpointer",
      "human in the loop",
      "LangSmith",
      "agent reliability",
    ],
  },
  {
    slug: "nextjs-cpanel-shared-hosting-swc-build-fails",
    title: "Deploying Next.js on cPanel Shared Hosting When the SWC Build Fails",
    seoTitle: "Next.js on cPanel When the SWC Build Fails | Usman Hafeez",
    description:
      "Fix the GLIBC SWC error on cPanel shared hosting: the WASM fallback, building with --webpack inside CloudLinux limits, Passenger and safe rebuilds.",
    published: "2026-12-03",
    related: ["nextjs-16-cache-components-partial-prefetching", "multi-tenant-saas-aws-eks"],
    keywords: [
      "Next.js cPanel",
      "Failed to load SWC binary",
      "GLIBC not found",
      "Next.js shared hosting",
      "Phusion Passenger",
      "CloudLinux",
      "Next.js 16",
      "standalone output",
    ],
  },
  {
    slug: "load-testing-20000-concurrent-users",
    title: "Load Testing to 20,000 Concurrent Users: What Actually Matters",
    seoTitle: "Load Testing to 20,000 Concurrent Users | Usman Hafeez",
    description:
      "How to load test at 20,000 concurrent users with k6: Little's Law, open vs closed models, coordinated omission, percentiles and common bottlenecks.",
    published: "2026-12-03",
    related: ["multi-tenant-saas-aws-eks", "live-gps-tracking-socket-io-redis"],
    keywords: [
      "load testing",
      "k6",
      "concurrent users",
      "Little's Law",
      "coordinated omission",
      "p95 latency",
      "performance testing",
      "capacity planning",
    ],
  },
  {
    slug: "guardrails-for-ai-coding-agents",
    title:
      "Guardrails for AI Coding Agents: Running Several Agents Safely on One Repo",
    seoTitle: "Guardrails for AI Coding Agents | Usman Hafeez",
    description:
      "Practical guardrails for AI coding agents: one worktree per agent, sandboxes, scoped tokens, prompt injection defenses and CI-based verification.",
    published: "2026-11-27",
    related: ["tracing-ai-agents-opentelemetry-genai", "mcp-server-ai-assistant-fleet-data"],
    keywords: [
      "AI coding agents",
      "agent guardrails",
      "parallel coding agents",
      "git worktrees",
      "prompt injection",
      "sandboxing",
      "least privilege",
      "CI verification",
    ],
  },
  {
    slug: "tracing-ai-agents-opentelemetry-genai",
    title:
      "Tracing AI Agents with OpenTelemetry: What the GenAI Conventions Actually Say in 2026",
    seoTitle: "Tracing AI Agents with OpenTelemetry GenAI | Usman Hafeez",
    description:
      "Where OpenTelemetry's GenAI conventions stand in 2026, the agent and tool spans that matter, opt-in content capture and how to instrument an agent.",
    published: "2026-11-27",
    related: ["guardrails-for-ai-coding-agents", "mcp-server-ai-assistant-fleet-data"],
    keywords: [
      "OpenTelemetry",
      "GenAI semantic conventions",
      "AI agent observability",
      "LLM tracing",
      "invoke_agent",
      "execute_tool",
      "LangGraph",
      "Python",
    ],
  },
  {
    slug: "nextjs-16-cache-components-partial-prefetching",
    title: "Next.js 16 Cache Components and Partial Prefetching in Practice",
    seoTitle: "Next.js 16 Cache Components in Practice | Usman Hafeez",
    description:
      "How Next.js 16.4 Cache Components work: use cache, cacheLife, revalidateTag vs updateTag, Partial Prefetching, navigation() and ensureStatic.",
    published: "2026-11-27",
    related: ["multi-tenant-saas-aws-eks", "live-gps-tracking-socket-io-redis"],
    keywords: [
      "Next.js 16",
      "Cache Components",
      "use cache",
      "Partial Prefetching",
      "revalidateTag",
      "updateTag",
      "ensureStatic",
      "proxy.ts",
    ],
  },
  {
    slug: "mcp-server-ai-assistant-fleet-data",
    title:
      "Letting an AI Assistant Query Live Fleet Data Safely with an MCP Server",
    seoTitle: "Safe MCP Server for Live Fleet Data | Usman Hafeez",
    description:
      "How a 29-tool MCP server lets an AI assistant query a live multi-tenant fleet platform safely, with tenant isolation, role checks and read-only tools.",
    published: "2026-11-23",
    related: ["tracing-ai-agents-opentelemetry-genai", "live-gps-tracking-socket-io-redis"],
    keywords: [
      "MCP server",
      "Model Context Protocol",
      "AI assistant",
      "AI agents",
      "multi-tenant SaaS",
      "role-based access control",
      "prompt injection",
      "fleet management",
      "Node.js",
    ],
  },
  {
    slug: "live-gps-tracking-socket-io-redis",
    title:
      "Live GPS Tracking for a Multi-Tenant Fleet Platform with Socket.IO and Redis",
    seoTitle: "Live GPS Tracking with Socket.IO and Redis | Usman Hafeez",
    description:
      "How one Node.js API streams live bus positions to six apps with Socket.IO and Redis, keeps tenants isolated and handles offline drivers.",
    published: "2026-11-23",
    related: ["reliable-iot-messaging-nestjs-mqtt", "mcp-server-ai-assistant-fleet-data"],
    keywords: [
      "live GPS tracking",
      "Socket.IO",
      "Redis adapter",
      "real-time",
      "Node.js",
      "Express",
      "MongoDB",
      "fleet management",
      "multi-tenant SaaS",
    ],
  },
  {
    slug: "reliable-iot-messaging-nestjs-mqtt",
    title: "Building Reliable IoT Messaging with NestJS, MQTT and MongoDB",
    seoTitle: "IoT Messaging with NestJS and MQTT | Usman Hafeez",
    description:
      "Patterns for reliable device backends: MQTT topic design, device provisioning, QoS choices, idempotent processing and MongoDB transactions in NestJS.",
    published: "2026-11-23",
    related: ["live-gps-tracking-socket-io-redis", "multi-tenant-saas-aws-eks"],
    keywords: [
      "MQTT",
      "NestJS",
      "MongoDB transactions",
      "IoT backend",
      "device provisioning",
      "idempotency",
      "vehicle tracking",
      "Node.js",
    ],
  },
  {
    slug: "multi-tenant-saas-aws-eks",
    title:
      "How We Serve 100+ Client Websites from One Multi-Tenant SaaS on AWS EKS",
    seoTitle: "Multi-Tenant SaaS on AWS EKS for 100+ Sites | Usman Hafeez",
    description:
      "How one Next.js renderer on AWS EKS serves 100+ customer websites: hostname routing, automatic HTTPS, Redis caching and safe deploys.",
    published: "2026-11-23",
    related: ["nextjs-16-cache-components-partial-prefetching", "reliable-iot-messaging-nestjs-mqtt"],
    keywords: [
      "multi-tenant SaaS",
      "AWS EKS",
      "Kubernetes",
      "Next.js multi-tenant",
      "custom domains",
      "cert-manager",
      "Redis caching",
      "Helm",
      "GitHub Actions",
      "SaaS architecture",
    ],
  },
];

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}

/** The date an article last changed: its update date, or else its publish date. */
export const modifiedDate = (post: Post) => post.updated ?? post.published;
