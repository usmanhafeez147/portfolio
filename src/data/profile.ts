/** Bump when homepage or landing-page content changes; feeds the sitemap and ProfilePage. */
export const SITE_UPDATED = "2026-12-30";

export const profile = {
  name: "Usman Hafeez",
  fullName: "Usman Abdul Hafeez",
  handle: "usmanhafeez147",
  title: "System Architect and Full-Stack Tech Lead",
  location: "Faisalabad, Pakistan",
  siteUrl: "https://usmanhafeez147.vercel.app",
  tagline:
    "I architect and ship SaaS products that run in production, and I own both the code and the cloud platform underneath it.",
  summary: [
    "I am Usman Abdul Hafeez, known online as Usman Hafeez (usmanhafeez147), a System Architect and Full-Stack Tech Lead based in Faisalabad, Pakistan.",
    "I have spent more than nine years building full-stack products and the infrastructure they run on, from my first Laravel apps in 2016 to leading architecture for a multi-tenant SaaS platform on AWS EKS at Teamcube today.",
    "I lead teams of four to six developers, and I care about delivery that holds up under real users: sensible architecture, CI/CD, monitoring and clear ownership of production.",
    "Lately I have been building AI agents, RAG pipelines and MCP servers, and wiring them into real products.",
  ],
  email: "usmanhafeez147@gmail.com",
  phone: "+92 343 1854867",
  phoneE164: "+923431854867",
  whatsapp: "https://wa.me/923431854867",
  links: {
    github: "https://github.com/usmanhafeez147",
    linkedin: "https://www.linkedin.com/in/usmanhafeez147",
    stackoverflow: "https://stackoverflow.com/users/6328618/usman-hafeez",
    upwork: "https://www.upwork.com/freelancers/~01653fe16c02cc7163",
    fiverr: "https://www.fiverr.com/usmanhafeez447",
    freecodecamp: "https://www.freecodecamp.org/usmanhafeez147",
    devto: "https://dev.to/usmanhafeez147",
    hashnode: "https://usmanhafeez147.hashnode.dev",
    medium: "https://medium.com/@usmanhafeez147",
    blogger: "https://usmanhafeez147.blogspot.com",
  },
  alternateNames: ["Usman Abdul Hafeez", "usmanhafeez147"],
};

export const stats = [
  { value: "9+", label: "Years in full-stack and DevOps" },
  { value: "100+", label: "Websites deployed by the Teamcube platform" },
  { value: "99.9%", label: "Uptime held across client systems" },
  { value: "4 to 6", label: "Developers led" },
];

export const skillGroups = [
  {
    name: "Frontend",
    items: ["Next.js", "React", "Vue and Nuxt", "TypeScript", "Tailwind CSS"],
  },
  {
    name: "Backend",
    items: [
      "Node.js",
      "NestJS",
      "Express",
      "Python and FastAPI",
      "Laravel and PHP",
      "REST and WebSockets",
    ],
  },
  {
    name: "Data",
    items: ["PostgreSQL", "MySQL", "MongoDB", "Redis"],
  },
  {
    name: "Cloud and DevOps",
    items: [
      "AWS (EKS and more)",
      "Kubernetes",
      "Docker",
      "Terraform",
      "GitHub Actions CI/CD",
      "Nginx",
      "GCP",
    ],
  },
  {
    name: "AI",
    items: [
      "AI agents",
      "RAG",
      "LangChain and LangGraph",
      "Model Context Protocol (MCP)",
      "OpenAI Agent SDK",
      "Ollama and local LLMs",
    ],
  },
  {
    name: "Also",
    items: ["MQTT and IoT", "C++ on Linux", "Firebase Auth", "Telegram bots", "Multi-tenant SaaS", "RBAC"],
  },
];

export const experience = [
  {
    role: "System Architect and Full-Stack Tech Lead",
    company: "Teamcube",
    period: "March 2024 to present",
    summary:
      "Design and lead the engineering of a multi-tenant, no-code website-builder SaaS on AWS EKS.",
    points: [
      "Next.js and Vue frontends with Node.js and Python services on PostgreSQL and MongoDB.",
      "The platform generates and deploys 100+ websites and cut time to launch by 70%.",
      "Moved releases to GitHub Actions CI/CD, with production incidents down 75%.",
      "Lowered cloud costs by 20 to 40% while leading a team of 4 to 6 developers.",
    ],
  },
  {
    role: "Senior Software Engineer",
    company: "Dot Kreativ (formerly Whistle-tech)",
    period: "October 2021 to December 2022",
    summary: "Part-time role alongside DevStrings.",
    points: [
      "Led web development and microservices architecture for 5+ concurrent client projects at 99.9% uptime.",
      "Built REST APIs and modular Node.js and PHP services that cut integration time for new features by about 30%.",
      "Tuned MySQL and MongoDB schemas for high-load endpoints and set up automated deployment and auto-scaling.",
      "Projects included Geniie.uk, a food delivery platform on the MEAN and MERN stacks.",
    ],
  },
  {
    role: "Senior Software Engineer and DevOps Engineer",
    company: "DevStrings",
    period: "March 2020 to March 2024",
    summary:
      "Led full-stack and DevOps engineering for four years across 10+ client systems on MERN, MEAN and Python.",
    points: [
      "Built deployment pipelines and auto-scaling infrastructure that reduced manual release effort by about 60%.",
      "Tuned PostgreSQL and MongoDB queries to cut response times on high-load endpoints by about 40%.",
      "Added monitoring and alerting that halved mean time to resolution.",
      "Key work included the LockMesh device management platform and its encrypted messaging apps.",
    ],
  },
  {
    role: "Web Developer",
    company: "Sunztech Intl",
    period: "September 2018 to March 2020",
    summary:
      "Built web applications for client projects on the MERN, MEAN and PHP stacks.",
    points: [
      "Developed REST APIs and normalized database schemas for client systems.",
      "Set up deployment pipelines and auto-scaling for production releases.",
    ],
  },
  {
    role: "Web Developer",
    company: "Beaconites",
    period: "October 2017 to September 2018",
    summary:
      "Built Laravel and Node.js web applications for multiple clients.",
    points: [
      "Implemented multi-auth guards, role-based access control and admin dashboards.",
      "Integrated payment gateways and third-party APIs, with MySQL query optimisation.",
    ],
  },
  {
    role: "Web Developer",
    company: "Genius Mind Zone",
    period: "February 2016 to September 2017",
    summary:
      "My first role, building PHP and Laravel applications from scratch for client projects.",
    points: [
      "Built admin panels, authentication, role-based access control and CRUD modules.",
      "Integrated REST APIs and worked with MySQL and Git across client projects.",
    ],
  },
];

export const projects = [
  {
    name: "Snooker Nova",
    blurb:
      "A snooker and pool platform by Websters Tech: a 3D table with its own ball physics for snooker, 8-ball and 9-ball, live online frames, a scoring app for real tables, and a portal for clubs with bookings, members and tournaments. Free to play in the browser.",
    tags: ["React Native", "Next.js", "Node.js", "Three.js", "Socket.IO", "MongoDB"],
    url: "https://snooker.thewebsters.tech/",
  },
  {
    name: "Fleet and Passenger Transport Platform",
    blurb:
      "A multi-tenant fleet and passenger transport platform: one Node.js API behind Next.js portals, Kotlin, Expo and web driver apps, and a public QR-code bus tracker with live GPS over WebSockets and role-based access. It includes an MCP server with 29 tools that lets an AI assistant query live fleet data.",
    tags: ["Node.js", "Next.js", "WebSockets", "MCP", "RBAC"],
  },
  {
    name: "Teamcube Website Builder",
    blurb:
      "A preset system that lets non-technical admins spin up category-specific websites (AI tools, e-commerce, SaaS) from templates, with each tenant built and rolled out automatically to Kubernetes through GitHub Actions.",
    tags: ["AWS EKS", "Next.js", "Vue", "PostgreSQL", "GitHub Actions"],
  },
  {
    name: "Seamline",
    blurb:
      "A made-to-measure tailoring platform with customer and shop portals and branded storefronts, live as the Seamline storefront by Websters Tech.",
    tags: ["SaaS", "Multi-tenant", "Next.js"],
    url: "https://seamline.thewebsters.tech",
  },
  {
    name: "OpenLDAP Key Directory for GnuPG",
    blurb:
      "An OpenLDAP-based directory for publishing and looking up GnuPG encryption keys.",
    tags: ["OpenLDAP", "GnuPG", "Security"],
  },
  {
    name: "LockMesh",
    blurb:
      "A device management platform with encrypted messaging apps, built during my time at DevStrings.",
    tags: ["Device management", "Encryption", "Messaging"],
  },
  {
    name: "Geniie.uk",
    blurb:
      "A food delivery platform built on the MEAN and MERN stacks while at Dot Kreativ.",
    tags: ["MEAN", "MERN", "Delivery"],
  },
  {
    name: "Fribe.io",
    blurb:
      "A NestJS and MongoDB platform using MQTT messaging, with careful transaction handling.",
    tags: ["NestJS", "MongoDB", "MQTT"],
  },
  {
    name: "Shopiz.io",
    blurb: "A production SaaS platform with third-party integrations.",
    tags: ["SaaS", "Integrations"],
  },
  {
    name: "Saferide.com.au",
    blurb:
      "SaaS infrastructure and APIs for vehicle tracking, including device provisioning.",
    tags: ["SaaS", "APIs", "Tracking", "IoT"],
  },
];

export const certifications = [
  {
    name: "Python",
    issuer: "freeCodeCamp",
    issued: "December 2026",
    url: "https://www.freecodecamp.org/certification/usmanhafeez147/python-v9",
  },
  {
    name: "Front End Development Libraries",
    issuer: "freeCodeCamp",
    issued: "November 2026",
    url: "https://www.freecodecamp.org/certification/usmanhafeez147/front-end-development-libraries-v9",
  },
  {
    name: "Responsive Web Design",
    issuer: "freeCodeCamp",
    issued: "November 2026",
    url: "https://www.freecodecamp.org/certification/usmanhafeez147/responsive-web-design-v9",
  },
  {
    name: "Back End Development and APIs",
    issuer: "freeCodeCamp",
    issued: "November 2026",
    url: "https://www.freecodecamp.org/certification/usmanhafeez147/back-end-development-and-apis-v9",
  },
  {
    name: "JavaScript",
    issuer: "freeCodeCamp",
    issued: "November 2026",
    url: "https://www.freecodecamp.org/certification/usmanhafeez147/javascript-v9",
  },
];

export const publications = [
  {
    title:
      "The Revolution in AI: Reasoning, Retrieval and Agents as the Three Shifts Behind a New Generation of Systems",
    venue: "Zenodo preprint",
    date: "17 November 2026",
    doi: "10.5281/zenodo.24298711",
    url: "https://doi.org/10.5281/zenodo.24298711",
    summary:
      "An article on how reasoning models, retrieval augmented generation and agents combine in modern AI systems, with design guidance for engineers.",
  },
];

export const education = {
  school: "Government College University, Faisalabad",
  degree: "Bachelor of Science in Information Technology",
  period: "2013 to 2017",
};
