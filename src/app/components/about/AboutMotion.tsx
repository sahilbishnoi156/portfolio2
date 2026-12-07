"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import {
  ABOUT_PHOTO,
  ABOUT_SUMMARY,
  ABOUT_SUMMARY_TAIL,
  FREELANCE_TIMELINE,
  NLARGECORP_URL,
  OPEN_TO_ROLES,
  PROFESSIONAL_EXPERIENCE_TOTAL,
  RCCB_TOOLTIP,
} from "@/data/about";
import type { Education, Experience, FreelanceItem } from "@/types/portfolio";

const EASE = [0.22, 1, 0.36, 1] as const;
const CELL = "px-[clamp(1rem,2vw,1.5rem)] py-[clamp(1rem,2vw,1.5rem)]";
const LABEL =
  "m-0 mb-4 text-[.75rem] font-normal uppercase tracking-[.16em] text-[#8a8a8a]";

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const listMotion = (reduced: boolean) =>
  ({
    initial: reduced ? false : "hidden",
    whileInView: "show",
    viewport: { once: true, amount: "some" },
    variants: { show: { transition: { staggerChildren: 0.09 } } },
  }) as const;

type HighlightSegment = {
  match: string;
  render: (text: string, key: string) => ReactNode;
};

const SUMMARY_HIGHLIGHTS: readonly HighlightSegment[] = [
  {
    match: "NLargecorp",
    render: (text, key) => (
      <a
        key={key}
        href={NLARGECORP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group/link inline-flex items-baseline gap-1 border-b border-white/50 text-white hover:text-blue-300 no-underline transition-colors duration-200 hover:border-blue-300 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
      >
        <span>{text}</span>
        <svg 
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="size-7 transition-transform duration-200 group-hover/link:translate-x-1 translate-y-1.5 motion-reduce:transition-none"
        >
          <path 

            d="M6.5 13.5L13.5 6.5M13.5 6.5V13.5M13.5 6.5H6.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
    ),
  },
  {
    match: "(that part was fun)",
    render: (text, key) => (
      <span key={key} className="italic text-[#d4d4d4]">
        {text}
      </span>
    ),
  },
  {
    match: '"let\'s do it"',
    render: (text, key) => (
      <span key={key} className="font-medium text-white">
        {text}
      </span>
    ),
  },
  {
    match: "electronics, sensors and physical AI experiments",
    render: (text, key) => (
      <span key={key} className="text-[#e5e5e5]">
        {text}
      </span>
    ),
  },
  {
    match: "LiDAR-based",
    render: (text, key) => (
      <span key={key} className="font-medium text-white">
        {text}
      </span>
    ),
  },
  {
    match: "Priorities.",
    render: (text, key) => (
      <span
        key={key}
        className="text-white "
      >
        {text}
      </span>
    ),
  },
];

function renderHighlightedSummary(text: string): ReactNode[] {
  let nodes: (string | ReactNode)[] = [text];

  for (const rule of SUMMARY_HIGHLIGHTS) {
    const nextNodes: (string | ReactNode)[] = [];
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      if (typeof node !== "string") {
        nextNodes.push(node);
        continue;
      }
      const idx = node.indexOf(rule.match);
      if (idx === -1) {
        nextNodes.push(node);
        continue;
      }
      if (idx > 0) nextNodes.push(node.slice(0, idx));
      nextNodes.push(rule.render(rule.match, `${rule.match}-${i}`));
      const rest = node.slice(idx + rule.match.length);
      if (rest) nextNodes.push(rest);
    }
    nodes = nextNodes;
  }

  return nodes;
}

export function AboutSummaryTail({ reduced }: { reduced?: boolean }) {
  const prefersReduced = useReducedMotionPreference();
  const isReduced = reduced ?? prefersReduced;
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [tailBefore, tailAfter] = ABOUT_SUMMARY_TAIL.trim().split("RCCB");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative mt-4">
      <p className="m-0 text-[clamp(.95rem,1.45vw,1.25rem)] leading-[1.45] font-normal tracking-[-.02em] text-[#8a8a8a]">
        <span aria-hidden="true" className="mr-2 font-mono text-[.85em] text-[#555]">
          {"//"}
        </span>
        {tailBefore}
        <span
          className="relative inline-block max-[36rem]:static"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          <button
            type="button"
            aria-describedby="rccb-tooltip"
            aria-expanded={open}
            onFocus={() => setOpen(true)}
            onBlur={(e) => {
              if (!wrapperRef.current?.contains(e.relatedTarget as Node)) {
                setOpen(false);
              }
            }}
            onClick={() => setOpen((prev) => !prev)}
            className={`cursor-help border-0 border-b border-dotted bg-transparent px-0.5 py-0 font-mono text-[.92em] transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
              open
                ? "border-white text-white"
                : "border-white/45 text-[#d4d4d4] hover:border-white hover:text-white"
            }`}
          >
            RCCB
          </button>

          <AnimatePresence>
            {open && (
              <motion.span
                id="rccb-tooltip"
                role="tooltip"
                initial={
                  isReduced
                    ? { opacity: 1 }
                    : { opacity: 0, y: 8, scale: 0.96, filter: "blur(4px)" }
                }
                animate={
                  isReduced
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
                }
                exit={
                  isReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 6, scale: 0.97, filter: "blur(3px)" }
                }
                transition={{ duration: isReduced ? 0 : 0.2, ease: EASE }}
                className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-3.5 block w-[22rem] -translate-x-1/2 border border-white/25 bg-[#0a0a0a]/95 px-5 py-4 text-left shadow-[0_14px_36px_rgba(0,0,0,.9)] backdrop-blur-md max-[36rem]:left-0 max-[36rem]:w-full max-[36rem]:max-w-[22rem] max-[36rem]:translate-x-0"
              >
                <span
                  aria-hidden="true"
                  className="mb-2.5 flex items-center justify-between border-b border-white/12 pb-1.5 font-mono text-[.82rem] uppercase tracking-[.15em] text-[#7a7a7a]"
                >
                  <span>RCCB // Note</span>
                  <span>Hardware</span>
                </span>
                <span className="block text-[.92rem] leading-[1.55] font-normal tracking-normal text-[#d4d4d4]">
                  {RCCB_TOOLTIP}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 border-b border-r border-white/25 bg-[#0a0a0a] max-[36rem]:hidden"
                />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        {tailAfter}
      </p>
    </div>
  );
}

export function AboutSummary() {
  const reduced = useReducedMotionPreference();

  return (
    <motion.div
      className="relative z-10 text-justify"
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <p className="m-0 text-[clamp(1.15rem,2vw,1.9rem)] leading-[1.42] font-medium tracking-[-.03em] text-[#a3a3a3]">
        {renderHighlightedSummary(ABOUT_SUMMARY)}
      </p>
      <AboutSummaryTail reduced={reduced} />
    </motion.div>
  );
}

export function EducationList({ items }: { items: readonly Education[] }) {
  const reduced = useReducedMotionPreference();

  return (
    <section aria-label="Education">
      <h3 className={LABEL}>Education</h3>
      <motion.ul
        className="m-0 list-none border-t border-white/16 p-0"
        {...listMotion(reduced)}
      >
        {items.map((item) => (
          <motion.li
            key={`${item.institution}-${item.degree}`}
            variants={itemVariants}
            className={`group grid grid-cols-[minmax(7rem,.38fr)_1fr] gap-x-[clamp(1rem,3vw,3rem)] gap-y-2 border-b border-white/16 ${CELL} transition-colors duration-300 hover:bg-white/80 motion-reduce:transition-none max-[36rem]:grid-cols-1`}
          >
            <div className="min-w-0">
              <p className="m-0 text-[.75rem] uppercase leading-[1.7] tracking-[.14em] text-[#8a8a8a] transition-colors group-hover:text-black/70">
                {item.period}
              </p>
              {item.grade && (
                <p className="m-0 mt-1 font-mono text-[.75rem] font-medium uppercase tracking-[.12em] text-white transition-colors group-hover:text-black">
                  {item.grade}
                </p>
              )}
            </div>
            <div className="min-w-0">
              <h4 className="m-0 text-[clamp(1.3rem,2.2vw,1.9rem)] leading-[1.05] font-semibold tracking-[-.04em] text-white transition-colors group-hover:text-black">
                {item.institution}
              </h4>
              <p className="m-0 mt-3 text-[clamp(.95rem,1.3vw,1.1rem)] leading-[1.4] tracking-[-.01em] text-[#aaa] transition-colors group-hover:text-black/75">
                {item.degree}, {item.field}
              </p>
              <p className="m-0 mt-1 text-[.75rem] uppercase tracking-[.14em] text-[#8a8a8a] transition-colors group-hover:text-black/70">
                {item.location}
              </p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}

export function FreelanceList({ items }: { items: readonly FreelanceItem[] }) {
  const reduced = useReducedMotionPreference();

  return (
    <section aria-label="Freelance Experience">
      <h3 className={LABEL}>Freelance Experience ({FREELANCE_TIMELINE})</h3>
      <motion.ul
        className="m-0 list-none border-t border-white/16 p-0"
        {...listMotion(reduced)}
      >
        {items.map((item) => (
          <motion.li
            key={`${item.period}-${item.title}`}
            variants={itemVariants}
            className={`group grid grid-cols-[minmax(7rem,.38fr)_1fr] gap-x-[clamp(1rem,3vw,3rem)] gap-y-2 border-b border-white/16 ${CELL} transition-colors duration-300 hover:bg-white/80 motion-reduce:transition-none max-[36rem]:grid-cols-1`}
          >
            <div className="min-w-0">
              <p className="m-0 text-[.75rem] uppercase leading-[1.7] tracking-[.14em] text-[#8a8a8a] transition-colors group-hover:text-black/70">
                {item.period}
              </p>
              <p className="m-0 mt-1 text-[.7rem] uppercase tracking-[.12em] text-[#777] transition-colors group-hover:text-black/65">
                {item.scope}
              </p>
            </div>
            <div className="min-w-0">
              <h4 className="m-0 text-[clamp(1.2rem,1.9vw,1.65rem)] leading-[1.1] font-semibold tracking-[-.04em] text-white transition-colors group-hover:text-black">
                {item.title}
              </h4>
              <ul className="m-0 mt-3 list-disc space-y-2 pl-4 text-[clamp(.88rem,1.05vw,.96rem)] leading-[1.55] text-[#aaa] transition-colors group-hover:text-black/75">
                {item.highlights.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}

export function ExperienceList({ items }: { items: readonly Experience[] }) {
  const reduced = useReducedMotionPreference();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const hasCurrent = items.some((item) => item.current);

  return (
    <section aria-label="Professional Experience">
      <h3 className={LABEL}>
        Professional Experience ({PROFESSIONAL_EXPERIENCE_TOTAL})
      </h3>
      <motion.ul
        className="m-0 list-none border-t border-white/16 p-0"
        {...listMotion(reduced)}
      >
        {!hasCurrent && (
          <motion.li
            variants={itemVariants}
            className="flex items-center gap-3 border-b border-white/16 px-[clamp(1rem,2vw,1.5rem)] py-4 text-[.75rem] uppercase tracking-[.14em]"
          >
            <i
              aria-hidden="true"
              className="block size-1.5 shrink-0 animate-pulse rounded-full bg-white motion-reduce:animate-none"
            />
            <span className="text-white">Now</span>
            <span className="text-[#aaa]">{OPEN_TO_ROLES}</span>
          </motion.li>
        )}

        {items.map((item, index) => {
          const open = openIndex === index;
          const panelId = `exp-panel-${index}`;

          return (
            <motion.li
              key={`${item.company}-${item.period}`}
              variants={itemVariants}
              className="group border-b border-white/16 transition-colors duration-300 hover:bg-white/80 motion-reduce:transition-none"
            >
              <h4 className="m-0">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(open ? null : index)}
                  className={`flex w-full cursor-pointer items-start justify-between gap-4 border-0 bg-transparent text-left ${CELL} focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white`}
                >
                  <span className="block min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[.75rem] uppercase tracking-[.14em] text-[#8a8a8a] transition-colors group-hover:text-black/70">
                      <span>{item.period}</span>
                      <span>{item.location}</span>
                    </span>
                    <span className="mt-4 block text-[clamp(1.4rem,2.4vw,2.1rem)] leading-none font-semibold tracking-[-.04em] text-white transition-colors group-hover:text-black">
                      {item.company}
                    </span>
                    <span className="mt-2 block text-[clamp(.95rem,1.3vw,1.1rem)] leading-[1.4] font-normal tracking-[-.01em] text-[#aaa] transition-colors group-hover:text-black/75">
                      {item.role}
                    </span>
                  </span>

                  {/* plus turns into minus when open */}
                  <span
                    aria-hidden="true"
                    className="relative mt-1 block size-3.5 shrink-0 text-[#8a8a8a] transition-colors group-hover:text-black"
                  >
                    <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
                    <span
                      className={`absolute inset-y-0 left-1/2 w-px bg-current transition-transform duration-300 ${
                        open ? "scale-y-0" : ""
                      }`}
                    />
                  </span>
                </button>
              </h4>

              {/* Keep all highlights in SSR HTML for crawlability while visually collapsing closed panels */}
              <motion.div
                id={panelId}
                role="region"
                aria-label={`${item.company} highlights`}
                aria-hidden={!open}
                inert={!open}
                initial={false}
                animate={
                  open
                    ? { height: "auto", opacity: 1 }
                    : { height: 0, opacity: 0 }
                }
                transition={{ duration: reduced ? 0 : 0.4, ease: EASE }}
                className="overflow-hidden"
              >
                <ul className="m-0 grid list-disc gap-2.5 px-[clamp(1rem,2vw,1.5rem)] pb-[clamp(1rem,2vw,1.5rem)]">
                  {item.highlights.map((point) => (
                    <li
                      key={point}
                      className="relative ml-5 text-[clamp(.88rem,1.05vw,.98rem)] leading-[1.6] text-[#aaa] transition-colors group-hover:text-black/75"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </motion.li>
          );
        })}
      </motion.ul>
    </section>
  );
}

export function AboutPhoto({ hasPhoto }: { hasPhoto: boolean }) {
  const reduced = useReducedMotionPreference();
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  const showImage = hasPhoto && !failed;

  return (
    <motion.figure
      ref={ref}
      className="group relative m-0 aspect-[4/3.53] w-full overflow-hidden border border-white/16 bg-[#0b0b0b]"
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <motion.div
        className="absolute inset-[-8%]"
        style={reduced ? undefined : { y }}
      >
        {showImage ? (
          <Image
            src={ABOUT_PHOTO}
            alt="Portrait of Sahil Poonia"
            fill
            quality={100}
            sizes="(max-width: 50rem) 100vw, 40vw"
            onError={() => setFailed(true)}
            className="object-cover object-[45%_50%] grayscale-100 contrast-110 transition duration-700 group-hover:scale-[1.03] group-hover:contrast-125 motion-reduce:transition-none"
          />
        ) : (
          <div className="absolute inset-0 grid place-content-center gap-2 bg-[linear-gradient(135deg,#181818,#080808)] text-center">
            <span className="text-[clamp(1.2rem,2.4vw,2rem)] font-semibold uppercase tracking-[-.04em] text-white/75">
              Sahil Poonia
            </span>
            <span className="text-[.72rem] uppercase tracking-[.14em] text-white/60">
              Portrait coming soon
            </span>
          </div>
        )}
      </motion.div>

      {/* legibility gradient for the caption */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#050505] to-transparent"
      />

      {/* corner ticks */}
      {[
        "left-3 top-3 border-l border-t",
        "right-3 top-3 border-r border-t",
        "left-3 bottom-3 border-b border-l",
        "right-3 bottom-3 border-b border-r",
      ].map((c) => (
        <span
          key={c}
          aria-hidden="true"
          className={`pointer-events-none absolute size-3 border-white/60 ${c}`}
        />
      ))}

      <figcaption className="absolute inset-x-5 bottom-5 flex justify-between gap-2 text-[.72rem] uppercase tracking-[.1em] text-[#aaa] max-[36rem]:text-[.68rem]">
        <span>Fig. 01 — Sahil Poonia</span>
        <span>Based in India</span>
      </figcaption>
    </motion.figure>
  );
}
