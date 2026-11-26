import type { TechCategory, TechTool } from "@/types/portfolio";

export const TECH_CATEGORIES: readonly TechCategory[] = [
  "All",
  "Language",
  "Frontend",
  "Backend",
  "Database",
  "DevOps",
  "Concepts",
] as const;

// Order = placement (top to bottom, then next column). Delete a line and the grid reflows.
export const TECH_TOOLS: readonly TechTool[] = [
  // Languages
  {
    symbol: "JS",
    name: "JavaScript",
    category: "Language",
    note: "The language of the web, running in every browser and on the server.",
  },
  {
    symbol: "TS",
    name: "TypeScript",
    category: "Language",
    note: "JavaScript with static types, so mistakes show up before they ship.",
  },
  {
    symbol: "Java",
    name: "Java",
    category: "Language",
    note: "A mature, strongly typed language for backend systems and Android.",
  },
  {
    symbol: "Kt",
    name: "Kotlin",
    category: "Language",
    note: "A concise, modern JVM language, the standard for Android development.",
  },
  {
    symbol: "C++",
    name: "C/C++",
    category: "Language",
    note: "Low-level languages for performance, memory control and systems work.",
  },

  // Frontend
  {
    symbol: "React",
    name: "React",
    category: "Frontend",
    note: "A component model for building interactive user interfaces.",
    href: "/articles/react-in-production",
  },
  {
    symbol: "Next",
    name: "Next.js",
    category: "Frontend",
    note: "A React framework for routing, server rendering and full-stack apps.",
  },
  {
    symbol: "Flutter",
    name: "Flutter",
    category: "Frontend",
    note: "Google's toolkit for building mobile apps from a single codebase.",
  },
  {
    symbol: "HTML",
    name: "HTML/CSS",
    category: "Frontend",
    note: "The foundation of every web page: structure, layout and styling.",
  },
  {
    symbol: "TW",
    name: "Tailwind CSS",
    category: "Frontend",
    note: "Utility-first CSS for building custom designs quickly and consistently.",
  },
  {
    symbol: "Motion",
    name: "Motion",
    category: "Frontend",
    note: "A React animation library for gestures, layout and scroll-driven effects.",
  },
  {
    symbol: "GSAP",
    name: "GSAP",
    category: "Frontend",
    note: "A timeline-based animation library, great for scroll and sequenced motion.",
  },
  {
    symbol: "Three",
    name: "Three.js",
    category: "Frontend",
    note: "WebGL in the browser for 3D scenes, shaders and interactive graphics.",
  },

  // Backend
  {
    symbol: "Node",
    name: "Node.js",
    category: "Backend",
    note: "JavaScript runtime for servers, scripts and tooling.",
  },
  {
    symbol: "Exp",
    name: "Express.js",
    category: "Backend",
    note: "A minimal, flexible web framework for Node.js APIs.",
  },
  {
    symbol: "Nest",
    name: "NestJS",
    category: "Backend",
    note: "A structured TypeScript framework for scalable Node.js backends.",
  },
  {
    symbol: "REST",
    name: "REST APIs",
    category: "Backend",
    note: "Resource-based HTTP APIs: predictable, cacheable and easy to consume.",
  },
  {
    symbol: "GQL",
    name: "GraphQL",
    category: "Backend",
    note: "A query language where clients ask for exactly the data they need.",
  },

  // Databases
  {
    symbol: "Mongo",
    name: "MongoDB",
    category: "Database",
    note: "A document database for flexible, JSON-shaped data.",
  },
  {
    symbol: "MySQL",
    name: "MySQL",
    category: "Database",
    note: "A widely used relational database with solid SQL support.",
  },
  {
    symbol: "PG",
    name: "PostgreSQL",
    category: "Database",
    note: "A relational database known for reliability and advanced SQL features.",
  },
  {
    symbol: "Prisma",
    name: "Prisma",
    category: "Database",
    note: "A type-safe ORM that turns your schema into a typed database client.",
  },
  {
    symbol: "Redis",
    name: "Redis",
    category: "Database",
    note: "An in-memory store for caching, queues and fast lookups.",
  },

  // DevOps & cloud
  {
    symbol: "AWS",
    name: "AWS (S3, EC2)",
    category: "DevOps",
    note: "Cloud hosting and storage: EC2 for compute, S3 for files and assets.",
  },
  {
    symbol: "Docker",
    name: "Docker",
    category: "DevOps",
    note: "Packages an app and its dependencies into portable containers.",
  },
  {
    symbol: "Nginx",
    name: "Nginx",
    category: "DevOps",
    note: "A fast web server and reverse proxy for routing and load balancing.",
  },
  {
    symbol: "CI/CD",
    name: "CI/CD",
    category: "DevOps",
    note: "Automated build, test and deploy pipelines so shipping stays boring.",
  },
  {
    symbol: "Git",
    name: "Git",
    category: "DevOps",
    note: "Version control for tracking changes and collaborating on code.",
  },
  {
    symbol: "Linux",
    name: "Linux",
    category: "DevOps",
    note: "The environment most servers run on, and where the command line lives.",
  },

  // Concepts
  {
    symbol: "OOP",
    name: "OOP",
    category: "Concepts",
    note: "Modeling software as objects: encapsulation, inheritance and polymorphism.",
  },
  {
    symbol: "SOLID",
    name: "SOLID Principles",
    category: "Concepts",
    note: "Five design principles for code that stays easy to extend and maintain.",
  },
  {
    symbol: "Dist",
    name: "Distributed Systems",
    category: "Concepts",
    note: "Designing services that work together across machines and survive failures.",
  },
  {
    symbol: "Thread",
    name: "Multithreading",
    category: "Concepts",
    note: "Running work concurrently while keeping shared state safe.",
  },
  {
    symbol: "HLD",
    name: "HLD / LLD",
    category: "Concepts",
    note: "High-level architecture and low-level class design for a system.",
  },
  {
    symbol: "OAuth",
    name: "OAuth",
    category: "Concepts",
    note: "A standard for delegated, token-based authorization.",
  },
  {
    symbol: "Sys",
    name: "System Design",
    category: "Concepts",
    note: "Planning how components, data and traffic fit together at scale.",
  },
] as const;
