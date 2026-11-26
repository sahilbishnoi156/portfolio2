"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";

const CATEGORIES = ["All", "Language", "Frontend", "Backend", "Database", "DevOps", "Concepts"] as const;
type Filter = (typeof CATEGORIES)[number];

type Tool = {
  symbol: string;
  name: string;
  category: Exclude<Filter, "All">;
  note: string;
  href?: string; // optional: link to an article about how you used it
};


// Order = placement (top to bottom, then next column). Delete a line and the grid reflows.
const TOOLS: Tool[] = [
  // Languages
  { symbol: "JS", name: "JavaScript", category: "Language", note: "The language of the web, running in every browser and on the server." },
  { symbol: "TS", name: "TypeScript", category: "Language", note: "JavaScript with static types, so mistakes show up before they ship." },
  { symbol: "Java", name: "Java", category: "Language", note: "A mature, strongly typed language for backend systems and Android." },
  { symbol: "Kt", name: "Kotlin", category: "Language", note: "A concise, modern JVM language, the standard for Android development." },
  { symbol: "C++", name: "C/C++", category: "Language", note: "Low-level languages for performance, memory control and systems work." },

  // Frontend
  { symbol: "React", name: "React", category: "Frontend", note: "A component model for building interactive user interfaces.", href: "/articles/react-in-production" },
  { symbol: "Next", name: "Next.js", category: "Frontend", note: "A React framework for routing, server rendering and full-stack apps." },
  { symbol: "Flutter", name: "Flutter", category: "Frontend", note: "Google's toolkit for building mobile apps from a single codebase." },
  { symbol: "HTML", name: "HTML/CSS", category: "Frontend", note: "The foundation of every web page: structure, layout and styling." },
  { symbol: "TW", name: "Tailwind CSS", category: "Frontend", note: "Utility-first CSS for building custom designs quickly and consistently." },
  { symbol: "Motion", name: "Motion", category: "Frontend", note: "A React animation library for gestures, layout and scroll-driven effects." },
  { symbol: "GSAP", name: "GSAP", category: "Frontend", note: "A timeline-based animation library, great for scroll and sequenced motion." },
  { symbol: "Three", name: "Three.js", category: "Frontend", note: "WebGL in the browser for 3D scenes, shaders and interactive graphics." },

  // Backend
  { symbol: "Node", name: "Node.js", category: "Backend", note: "JavaScript runtime for servers, scripts and tooling." },
  { symbol: "Exp", name: "Express.js", category: "Backend", note: "A minimal, flexible web framework for Node.js APIs." },
  { symbol: "Nest", name: "NestJS", category: "Backend", note: "A structured TypeScript framework for scalable Node.js backends." },
  { symbol: "REST", name: "REST APIs", category: "Backend", note: "Resource-based HTTP APIs: predictable, cacheable and easy to consume." },
  { symbol: "GQL", name: "GraphQL", category: "Backend", note: "A query language where clients ask for exactly the data they need." },

  // Databases
  { symbol: "Mongo", name: "MongoDB", category: "Database", note: "A document database for flexible, JSON-shaped data." },
  { symbol: "MySQL", name: "MySQL", category: "Database", note: "A widely used relational database with solid SQL support." },
  { symbol: "PG", name: "PostgreSQL", category: "Database", note: "A relational database known for reliability and advanced SQL features." },
  { symbol: "Prisma", name: "Prisma", category: "Database", note: "A type-safe ORM that turns your schema into a typed database client." },
  { symbol: "Redis", name: "Redis", category: "Database", note: "An in-memory store for caching, queues and fast lookups." },

  // DevOps & cloud
  { symbol: "AWS", name: "AWS (S3, EC2)", category: "DevOps", note: "Cloud hosting and storage: EC2 for compute, S3 for files and assets." },
  { symbol: "Docker", name: "Docker", category: "DevOps", note: "Packages an app and its dependencies into portable containers." },
  { symbol: "Nginx", name: "Nginx", category: "DevOps", note: "A fast web server and reverse proxy for routing and load balancing." },
  { symbol: "CI/CD", name: "CI/CD", category: "DevOps", note: "Automated build, test and deploy pipelines so shipping stays boring." },
  { symbol: "Git", name: "Git", category: "DevOps", note: "Version control for tracking changes and collaborating on code." },
  { symbol: "Linux", name: "Linux", category: "DevOps", note: "The environment most servers run on, and where the command line lives." },

  // Concepts
  { symbol: "OOP", name: "OOP", category: "Concepts", note: "Modeling software as objects: encapsulation, inheritance and polymorphism." },
  { symbol: "SOLID", name: "SOLID Principles", category: "Concepts", note: "Five design principles for code that stays easy to extend and maintain." },
  { symbol: "Dist", name: "Distributed Systems", category: "Concepts", note: "Designing services that work together across machines and survive failures." },
  { symbol: "Thread", name: "Multithreading", category: "Concepts", note: "Running work concurrently while keeping shared state safe." },
  { symbol: "HLD", name: "HLD / LLD", category: "Concepts", note: "High-level architecture and low-level class design for a system." },
  { symbol: "OAuth", name: "OAuth", category: "Concepts", note: "A standard for delegated, token-based authorization." },
  { symbol: "Sys", name: "System Design", category: "Concepts", note: "Planning how components, data and traffic fit together at scale." },
];

const COLS = 12;
const ROWS = 3;
const EASE = [0.22, 1, 0.36, 1] as const;

// Longer symbols get smaller text so every label fits its tile.
function symbolScale(symbol: string) {
  const n = symbol.length;
  if (n <= 2) return 1;
  if (n === 3) return 0.82;
  if (n === 4) return 0.64;
  if (n === 5) return 0.52;
  if (n === 6) return 0.44;
  return 0.38;
}

export default function TechGrid({ reduced }: { reduced: boolean }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [active, setActive] = useState<Tool>(TOOLS[0]);
  const gridRef = useRef<HTMLDivElement>(null);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = gridRef.current;
    if (!el || reduced) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const [pinned, setPinned] = useState(false);

  const preview = (tool: Tool) => {
    if (!pinned) setActive(tool);
  };

  const select = (tool: Tool) => {
    if (pinned && active.name === tool.name) {
      setPinned(false); // click again to unpin
    } else {
      setActive(tool);
      setPinned(true);
    }
  };

  const chooseFilter = (next: Filter) => {
    setFilter(next);
    setPinned(false);
    const first = TOOLS.find((t) => next === "All" || t.category === next);
    if (first) setActive(first);
  };

  // Cells render row by row; tools are placed column by column.
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const index = col * ROWS + row;
    return index < TOOLS.length ? index : -1;
  });

  return (
    <div className="mt-[clamp(2rem,6vw,5rem)]">
      {/* Controls + explanation, above the grid */}
      <div className="mb-[clamp(1.25rem,2.5vw,2rem)] grid grid-cols-[minmax(0,1fr)_minmax(16rem,.9fr)] gap-[clamp(1.5rem,4vw,4rem)] max-[50rem]:grid-cols-1">
        <div className="flex flex-col gap-4 justify-between">
          <h2 className="m-0 text-[clamp(2rem,4vw,5rem)] leading-[.98] tracking-[-.05em] uppercase " data-reveal>
            The elements of my work.
          </h2>
          <div role="group" aria-label="Filter by category" className="flex flex-wrap content-end gap-2">

            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => chooseFilter(c)}
                className={`cursor-pointer border border-white/16 px-4 py-2 text-[.6rem] uppercase tracking-[.16em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${filter === c ? "bg-white text-black" : "bg-transparent text-[#aaa] hover:text-white"
                  }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite" className="min-h-40 border border-white/16 p-[clamp(1rem,2vw,1.5rem)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.name}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              <div className="flex items-baseline justify-between text-[.6rem] uppercase tracking-[.16em] text-[#777]">
                <span>
                  {active.category}
                  {pinned ? " · pinned" : ""}
                </span>
                <span>
                  {String(TOOLS.indexOf(active) + 1).padStart(2, "0")} / {String(TOOLS.length).padStart(2, "0")}
                </span>
              </div>
              <h3 className="m-0 mt-3 text-[clamp(1.6rem,3vw,2.6rem)] leading-none font-semibold tracking-[-.05em]">
                {active.name}
              </h3>
              <p className="m-0 mt-3 text-[clamp(.9rem,1.1vw,1rem)] leading-[1.6] text-[#aaa]">{active.note}</p>
              {active.href &&
                (() => {
                  const linkClass =
                    "mt-5 inline-flex items-center gap-2 border-b border-white/40 pb-1 text-[.6rem] uppercase tracking-[.16em] text-white no-underline transition-[gap,border-color] duration-300 hover:gap-3 hover:border-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
                  const label = (
                    <>
                      How I use it <span aria-hidden="true">↗</span>
                    </>
                  );
                  return /^https?:\/\//.test(active.href) ? (
                    <a className={linkClass} href={active.href} target="_blank" rel="noopener noreferrer">
                      {label}
                    </a>
                  ) : (
                    <Link className={linkClass} href={active.href}>
                      {label}
                    </Link>
                  );
                })()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* The whole grid wipes in as one piece, no per-tile flashing */}
      <motion.div
        ref={gridRef}
        onPointerMove={onPointerMove}
        className="group/grid relative grid grid-cols-12 border-l border-t border-white/16 max-[50rem]:grid-cols-4"
        initial={reduced ? false : { clipPath: "inset(0% 100% 0% 0%)" }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
      >
        {cells.map((toolIndex, i) => {
          if (toolIndex === -1) {
            return (
              <div
                key={`ghost-${i}`}
                aria-hidden="true"
                className="grid aspect-square place-items-center border-b border-r border-white/16 text-[.7rem] text-white/10 max-[50rem]:hidden"
              >
                +
              </div>
            );
          }

          const tool = TOOLS[toolIndex];
          const isActive = active.name === tool.name;
          const filtering = filter !== "All";
          const inCategory = filtering && tool.category === filter;
          const dimmed = filtering && !inCategory;

          const state = isActive
            ? "bg-white text-black"
            : inCategory
              ? "bg-white/[.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.45)] hover:bg-white hover:text-black"
              : "bg-transparent text-white hover:bg-white hover:text-black";

          return (
            <button
              key={tool.name}
              type="button"
              onMouseEnter={() => preview(tool)}
              onFocus={() => preview(tool)}
              onClick={() => select(tool)}
              aria-label={`${tool.name}, ${tool.category}`}
              style={{ "--o": toolIndex } as React.CSSProperties}
              className={`relative aspect-square cursor-pointer border-b border-r border-white/16 p-0 text-left transition-[background-color,color,opacity,box-shadow] duration-300 max-[50rem]:[order:var(--o)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${state} ${dimmed ? "opacity-30" : ""
                }`}
            >
              <span className="absolute left-[.55rem] top-[.5rem] text-[.5rem] tracking-[.1em] opacity-60">
                {String(toolIndex + 1).padStart(2, "0")}
              </span>
              <span
                className="absolute inset-0 grid place-items-center font-semibold tracking-[-.04em]"
                style={{ fontSize: `calc(clamp(1.4rem,3.2vw,3rem) * ${symbolScale(tool.symbol)})` }}
              >
                {tool.symbol}
              </span>
              <span className="absolute inset-x-[.55rem] bottom-[.5rem] truncate text-[.5rem] uppercase tracking-[.08em]">
                {tool.name}
              </span>
            </button>
          );
        })}

        {/* cursor spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/grid:opacity-100 max-[50rem]:hidden"
          style={{
            background:
              "radial-gradient(16rem circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,.06), transparent 70%)",
          }}
        />
      </motion.div>
    </div>
  );
}