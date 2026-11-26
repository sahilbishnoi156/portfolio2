"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import {
  ABOUT_PHOTO,
  ABOUT_SUMMARY,
  ABOUT_SUMMARY_TAIL,
  OPEN_TO_ROLES,
} from "@/data/about";
import type { Education, Experience } from "@/types/portfolio";

const EASE = [0.22, 1, 0.36, 1] as const;
const CELL = "px-[clamp(1rem,2vw,1.5rem)] py-[clamp(1rem,2vw,1.5rem)]";
const LABEL =
  "m-0 mb-4 text-[.6rem] font-normal uppercase tracking-[.16em] text-[#8a8a8a]";

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

const listMotion = (reduced: boolean) =>
  ({
    initial: reduced ? false : "hidden",
    whileInView: "show",
    viewport: { once: true, amount: 0.15 },
    variants: { show: { transition: { staggerChildren: 0.09 } } },
  }) as const;

export function AboutSummary() {
  const reduced = useReducedMotionPreference();

  return (
    <motion.p
      className="m-0 max-w-[40rem] text-[clamp(1.3rem,2.4vw,2.1rem)] leading-[1.3] font-medium tracking-[-.035em] text-white"
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      {ABOUT_SUMMARY}
      <span className="text-[#8a8a8a]">{ABOUT_SUMMARY_TAIL}</span>
    </motion.p>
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
            <p className="m-0 text-[.6rem] uppercase leading-[1.7] tracking-[.16em] text-[#8a8a8a] transition-colors group-hover:text-black/70">
              {item.period}
            </p>
            <div className="min-w-0">
              <h4 className="m-0 text-[clamp(1.3rem,2.2vw,1.9rem)] leading-[1.05] font-semibold tracking-[-.04em] text-white transition-colors group-hover:text-black">
                {item.institution}
              </h4>
              <p className="m-0 mt-3 text-[clamp(.95rem,1.3vw,1.1rem)] leading-[1.4] tracking-[-.01em] text-[#aaa] transition-colors group-hover:text-black/75">
                {item.degree}, {item.field}
              </p>
              <p className="m-0 mt-1 text-[.6rem] uppercase tracking-[.16em] text-[#8a8a8a] transition-colors group-hover:text-black/70">
                {item.location}
                {item.grade ? ` · ${item.grade}` : ""}
              </p>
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
    <section aria-label="Experience">
      <h3 className={LABEL}>Experience</h3>
      <motion.ul
        className="m-0 list-none border-t border-white/16 p-0"
        {...listMotion(reduced)}
      >
        {!hasCurrent && (
          <motion.li
            variants={itemVariants}
            className="flex items-center gap-3 border-b border-white/16 px-[clamp(1rem,2vw,1.5rem)] py-4 text-[.6rem] uppercase tracking-[.16em]"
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
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[.6rem] uppercase tracking-[.16em] text-[#8a8a8a] transition-colors group-hover:text-black/70">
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
      initial={reduced ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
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
            className="object-cover object-[45%_50%] grayscale-90 contrast-110 transition duration-700 group-hover:scale-[1.03] group-hover:contrast-125 motion-reduce:transition-none"
          />
        ) : (
          <div className="absolute inset-0 grid place-content-center gap-2 bg-[linear-gradient(135deg,#181818,#080808)] text-center">
            <span className="text-[clamp(1.2rem,2.4vw,2rem)] font-semibold uppercase tracking-[-.04em] text-white/75">
              Sahil Poonia
            </span>
            <span className="text-[.55rem] uppercase tracking-[.16em] text-white/60">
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

      <figcaption className="absolute inset-x-5 bottom-5 flex justify-between gap-2 text-[.58rem] uppercase tracking-[.1em] text-[#aaa] max-[36rem]:text-[.5rem]">
        <span>Fig. 01 — Sahil Poonia</span>
        <span>Based in India</span>
      </figcaption>
    </motion.figure>
  );
}
