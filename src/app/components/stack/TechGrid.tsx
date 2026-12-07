"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { TECH_CATEGORIES, TECH_TOOLS } from "@/data/tech";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import type { TechCategory, TechTool } from "@/types/portfolio";
import { ArrowUpRightIcon } from "../icons/InterfaceIcons";

const COLS = 12;
const ROWS = 3;
const EASE = [0.22, 1, 0.36, 1] as const;

// Longer symbols get smaller text so every label fits its tile.
function symbolScale(symbol: string): number {
  const n = symbol.length;
  if (n <= 2) return 1;
  if (n === 3) return 0.82;
  if (n === 4) return 0.64;
  if (n === 5) return 0.52;
  if (n === 6) return 0.44;
  return 0.38;
}

// Cells render row by row; tools are placed column by column.
const CELLS = Array.from({ length: COLS * ROWS }, (_, i) => {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  const index = col * ROWS + row;
  return index < TECH_TOOLS.length ? index : -1;
});

export default function TechGrid({ reduced }: { reduced?: boolean }) {
  const prefersReduced = useReducedMotionPreference();
  const isReduced = reduced ?? prefersReduced;

  const [filter, setFilter] = useState<TechCategory>("All");
  const [active, setActive] = useState<TechTool>(TECH_TOOLS[0]);
  const [pinned, setPinned] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const gridRectRef = useRef<DOMRect | null>(null);

  const onPointerEnter = () => {
    if (!gridRef.current || isReduced) return;
    gridRectRef.current = gridRef.current.getBoundingClientRect();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = gridRef.current;
    if (!el || isReduced) return;
    const r = gridRectRef.current ?? el.getBoundingClientRect();
    gridRectRef.current = r;
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const onPointerLeave = () => {
    gridRectRef.current = null;
  };

  const preview = (tool: TechTool) => {
    if (!pinned) setActive(tool);
  };

  const scrollPreviewIntoView = () => {
    const el = previewRef.current;
    if (!el) return;
    const headerClearance = 96;
    const rect = el.getBoundingClientRect();
    if (rect.top < headerClearance || rect.bottom > window.innerHeight) {
      window.scrollTo({
        top: Math.max(0, window.scrollY + rect.top - headerClearance),
        behavior: isReduced ? "auto" : "smooth",
      });
    }
  };

  const select = (tool: TechTool) => {
    if (pinned && active.name === tool.name) {
      setPinned(false);
    } else {
      setActive(tool);
      setPinned(true);
      scrollPreviewIntoView();
    }
  };

  const chooseFilter = (next: TechCategory) => {
    setFilter(next);
    setPinned(false);
    const first = TECH_TOOLS.find((t) => next === "All" || t.category === next);
    if (first) setActive(first);
  };

  useEffect(() => {
    const handleSelectSkill = (event: Event) => {
      const skillName = (event as CustomEvent<{ skill?: string }>).detail?.skill;
      if (!skillName) return;

      const normalized = skillName.trim().toLowerCase();
      const matched =
        TECH_TOOLS.find((t) => t.name.toLowerCase() === normalized) ??
        TECH_TOOLS.find((t) => t.symbol.toLowerCase() === normalized);
      if (!matched) return;

      setFilter("All");
      setActive(matched);
      setPinned(true);

      const stackSection = document.getElementById("stack");
      if (stackSection) {
        stackSection.scrollIntoView({
          behavior: isReduced ? "auto" : "smooth",
          block: "start",
        });
      }
    };

    window.addEventListener("portfolio:select-skill", handleSelectSkill);
    return () => {
      window.removeEventListener("portfolio:select-skill", handleSelectSkill);
    };
  }, [isReduced]);

  return (
    <div className="mt-[clamp(2rem,6vw,5rem)]">
      {/* Controls + explanation, above the grid */}
      <div className="mb-[clamp(1.25rem,2.5vw,2rem)] grid grid-cols-[minmax(0,1fr)_minmax(16rem,.9fr)] gap-[clamp(1.5rem,4vw,4rem)] max-[50rem]:grid-cols-1">
        <div className="flex flex-col justify-between gap-4">
          <h2
            className="m-0 text-[clamp(2rem,4vw,5rem)] leading-[.98] tracking-[-.05em] uppercase"
            data-reveal
          >
            The elements of my work.
          </h2>
          <div
            role="group"
            aria-label="Filter by category"
            className="flex flex-wrap content-end gap-2"
          >
            {TECH_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => chooseFilter(c)}
                className={`cursor-pointer border border-white/16 px-4 py-2 text-[.72rem] uppercase tracking-[.14em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  filter === c
                    ? "bg-white text-black"
                    : "bg-transparent text-[#aaa] hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={previewRef}
          aria-live="polite"
          className={`min-h-40 border p-[clamp(1rem,2vw,1.5rem)] transition-colors duration-300 ${
            pinned ? "border-white/45 bg-white/[.02]" : "border-white/16"
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active.name}
              initial={isReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={isReduced ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: isReduced ? 0 : 0.25, ease: EASE }}
            >
              <div className="flex items-baseline justify-between text-[.75rem] uppercase tracking-[.14em] text-[#8a8a8a]">
                <span>
                  {active.category}
                  {pinned ? " · pinned" : ""}
                </span>
                <span>
                  {String(TECH_TOOLS.indexOf(active) + 1).padStart(2, "0")} /{" "}
                  {String(TECH_TOOLS.length).padStart(2, "0")}
                </span>
              </div>
              <h3 className="m-0 mt-3 text-[clamp(1.6rem,3vw,2.6rem)] leading-none font-semibold tracking-[-.05em]">
                {active.name}
              </h3>
              <p className="m-0 mt-3 text-[clamp(.9rem,1.1vw,1rem)] leading-[1.6] text-[#aaa]">
                {active.note}
              </p>
              {active.href &&
                (() => {
                  const linkClass =
                    "mt-5 inline-flex items-center gap-2 border-b border-white/40 pb-1 text-[.75rem] uppercase tracking-[.14em] text-white no-underline transition-[gap,border-color] duration-300 hover:gap-3 hover:border-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
                  const label = (
                    <>
                      How I use it <ArrowUpRightIcon />
                    </>
                  );
                  return /^https?:\/\//.test(active.href) ? (
                    <Link
                      className={linkClass}
                      href={active.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {label}
                    </Link>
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

      {/* Reveal with opacity/y and amount:"some" so tall mobile grids never stay clipped */}
      <motion.div
        ref={gridRef}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="group/grid relative grid grid-cols-12 border-l border-t border-white/16 max-[50rem]:grid-cols-4"
        initial={isReduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        {CELLS.map((toolIndex, i) => {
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

          const tool = TECH_TOOLS[toolIndex];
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
              aria-pressed={pinned && isActive}
              aria-label={`${tool.name}, ${tool.category}`}
              style={{ "--o": toolIndex } as React.CSSProperties}
              className={`relative aspect-square cursor-pointer border-b border-r border-white/16 p-0 text-left transition-[background-color,color,opacity,box-shadow] duration-300 max-[50rem]:[order:var(--o)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${state} ${
                dimmed ? "opacity-30" : ""
              }`}
            >
              <span className="absolute left-[.55rem] top-[.45rem] text-[.68rem] tracking-[.06em] opacity-75">
                {String(toolIndex + 1).padStart(2, "0")}
              </span>
              <span
                className="font-display absolute inset-0 grid place-items-center font-semibold tracking-[-.04em]"
                style={{
                  fontSize: `calc(clamp(1.4rem,3.2vw,3rem) * ${symbolScale(tool.symbol)})`,
                }}
              >
                {tool.symbol}
              </span>
              <span className="absolute inset-x-[.5rem] bottom-[.45rem] truncate text-[.66rem] uppercase tracking-[.03em] min-[64rem]:text-[.68rem]">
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
