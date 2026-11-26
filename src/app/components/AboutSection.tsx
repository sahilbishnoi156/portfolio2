"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";

const ABOUT_PHOTO = "/about-photo.jpg"; // put your photo in /public and set this

const EASE = [0.22, 1, 0.36, 1] as const;
const CELL = "px-[clamp(1rem,2vw,1.5rem)] py-[clamp(1rem,2vw,1.5rem)]";
const LABEL = "m-0 mb-4 text-[.6rem] font-normal uppercase tracking-[.16em] text-[#777]";

/* ----------------------------- Content ----------------------------- */

const SUMMARY =
  "I'm Sahil, a full-stack developer from India. I work across interfaces, APIs, and databases, and recently interned as a software development engineer at Amazon. Off the keyboard, you'll find me on a skateboard or with a guitar.";
const SUMMARY_TAIL = " I'm looking for an engineering team to join.";

export type Education = {
  degree: string;
  field: string;
  institution: string;
  location: string;
  period: string; // e.g. "2022 – 2026"
  grade?: string; // optional, e.g. "CGPA 8.5"
};

// Newest first. Add a master's here later.
export const EDUCATION: Education[] = [
  {
    degree: "High School", 
    field: "Non-Medical", 
    institution: "K.R. Convent School",
    location: "Sangaria, India", 
    period: "2021 - 2022", 
  },
  {
    degree: "Bachelors of Engineering (B.E.)", 
    field: "CSE", 
    institution: "Chitkara University",
    location: "Punjab, India", 
    period: "2022 - 2026", 
  },
];

export type Experience = {
  company: string;
  role: string;
  location: string;
  period: string; // e.g. "Jan 2026 – Jun 2026"
  current?: boolean; // true hides the "Now · Looking for a role" row
  highlights: string[]; // what you did there
};

// Newest first
export const EXPERIENCE: Experience[] = [
  {
    company: "Amazon",
    role: "Software Development Engineer Intern",
    location: "Bengaluru, India",
    period: "Jan 2026 - Jun 2026",
    highlights: [
      "Designed LLDs and BRDs for Media Detail Pages across Android Auto (Kotlin) and Apple CarPlay (Swift), unblocking OEM integrations for partners.",
      "Reduced playback latency by 25% by optimizing local database caching, analyzing multithreaded playback flows, and minimizing GraphQL response payloads by optimizing the fragments and queries.",
      "Increased automated integration test coverage by 10%, Authored technical documentation and proposed native Two Factor Auth and Google Maps integration architectures for the Automotive platform.",
    ],
  },
  {
    company: "Wissen Technology",
    role: "Trainee Analyst Intern",
    location: "Bengaluru, India",
    period: "Oct 2025 - Dec 2025",
    highlights: [
      "Built an internal recruitment platform using Spring Boot and React to streamline resource request submission, resource allocation, and staffing workflows across clients, SPOCs, and HR teams.",
      "Owned the client request management module by developing 10+ REST APIs and 4+ React screens for request submission, status tracking, and resource management workflows within an Agile development team.",
    ],
  },
];

const OPEN_TO_ROLES = "Looking for a software engineering role";

/* --------------------------- Shared motion --------------------------- */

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

/* ------------------------------ Summary ------------------------------ */

function Summary({ reduced }: { reduced: boolean }) {
  return (
    <motion.p
      className="m-0 max-w-[40rem] text-[clamp(1.3rem,2.4vw,2.1rem)] leading-[1.3] font-medium tracking-[-.035em] text-white"
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      {SUMMARY}
      <span className="text-[#777]">{SUMMARY_TAIL}</span>
    </motion.p>
  );
}

/* ----------------------------- Education ----------------------------- */

function EducationList({ items, reduced }: { items: Education[]; reduced: boolean }) {
  return (
    <section aria-label="Education">
      <h3 className={LABEL}>Education</h3>
      <motion.ul className="m-0 list-none border-t border-white/16 p-0" {...listMotion(reduced)}>
        {items.map((item) => (
          <motion.li
            key={`${item.institution}-${item.degree}`}
            variants={itemVariants}
            className={`group grid grid-cols-[minmax(7rem,.38fr)_1fr] gap-x-[clamp(1rem,3vw,3rem)] gap-y-2 border-b border-white/16 ${CELL} transition-colors duration-300 hover:bg-white/80 motion-reduce:transition-none max-[36rem]:grid-cols-1`}
          >
            <p className="m-0 text-[.6rem] uppercase leading-[1.7] tracking-[.16em] text-[#777] transition-colors group-hover:text-black/60">
              {item.period}
            </p>
            <div className="min-w-0">
              <h4 className="m-0 text-[clamp(1.3rem,2.2vw,1.9rem)] leading-[1.05] font-semibold tracking-[-.04em] text-white transition-colors group-hover:text-black">
                {item.institution}
              </h4>
              <p className="m-0 mt-3 text-[clamp(.95rem,1.3vw,1.1rem)] leading-[1.4] tracking-[-.01em] text-[#aaa] transition-colors group-hover:text-black/70">
                {item.degree}, {item.field}
              </p>
              <p className="m-0 mt-1 text-[.6rem] uppercase tracking-[.16em] text-[#777] transition-colors group-hover:text-black/60">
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

/* ----------------------------- Experience ---------------------------- */

function ExperienceList({ items, reduced }: { items: Experience[]; reduced: boolean }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // 0 = first item open by default
  const hasCurrent = items.some((item) => item.current);

  return (
    <section aria-label="Experience">
      <h3 className={LABEL}>Experience</h3>
      <motion.ul className="m-0 list-none border-t border-white/16 p-0" {...listMotion(reduced)}>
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
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[.6rem] uppercase tracking-[.16em] text-[#777] transition-colors group-hover:text-black/60">
                      <span>{item.period}</span>
                      <span>{item.location}</span>
                    </span>
                    <span className="mt-4 block text-[clamp(1.4rem,2.4vw,2.1rem)] leading-none font-semibold tracking-[-.04em] text-white transition-colors group-hover:text-black">
                      {item.company}
                    </span>
                    <span className="mt-2 block text-[clamp(.95rem,1.3vw,1.1rem)] leading-[1.4] font-normal tracking-[-.01em] text-[#aaa] transition-colors group-hover:text-black/70">
                      {item.role}
                    </span>
                  </span>

                  {/* plus turns into minus when open */}
                  <span
                    aria-hidden="true"
                    className="relative mt-1 block size-3.5 shrink-0 text-[#777] transition-colors group-hover:text-black"
                  >
                    <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
                    <span
                      className={`absolute inset-y-0 left-1/2 w-px bg-current transition-transform duration-300 ${open ? "scale-y-0" : ""
                        }`}
                    />
                  </span>
                </button>
              </h4>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-label={`${item.company} highlights`}
                    initial={reduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.4, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <ul className="m-0 grid list-disc gap-2.5 px-[clamp(1rem,2vw,1.5rem)] pb-[clamp(1rem,2vw,1.5rem)]">
                      {item.highlights.map((point) => (
                        <li
                          key={point}
                          className="relative ml-5 text-[clamp(.88rem,1.05vw,.98rem)] leading-[1.6] text-[#aaa] transition-colors  group-hover:text-black/70"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </motion.ul>
    </section>
  );
}

/* ------------------------------- Photo ------------------------------- */

function AboutPhoto({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <motion.figure
      ref={ref}
      className="group relative m-0 aspect-[4/3.53] w-full overflow-hidden border border-white/16 bg-[#0b0b0b]"
      initial={reduced ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div className="absolute inset-[-8%]" style={reduced ? undefined : { y }}>
        <Image
          src={ABOUT_PHOTO}
          alt="Portrait of Sahil Poonia"
          fill
          sizes="(max-width: 50rem) 100vw, 40vw"
          className="object-cover grayscale contrast-110 transition duration-700 group-hover:scale-[1.03] group-hover:contrast-125 motion-reduce:transition-none"
        />
      </motion.div>

      {/* legibility gradient for the caption */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#050505] to-transparent" />

      {/* corner ticks */}
      {[
        "left-3 top-3 border-l border-t",
        "right-3 top-3 border-r border-t",
        "left-3 bottom-3 border-b border-l",
        "right-3 bottom-3 border-b border-r",
      ].map((c) => (
        <span key={c} className={`pointer-events-none absolute size-3 border-white/60 ${c}`} />
      ))}

      <figcaption className="absolute inset-x-5 bottom-5 flex justify-between gap-2 text-[.58rem] uppercase tracking-[.1em] text-[#aaa] max-[36rem]:text-[.5rem]">
        <span>Fig. 01 — Sahil Poonia</span>
        <span>Based in India</span>
      </figcaption>
    </motion.figure>
  );
}

/* ------------------------------- Section ------------------------------ */

export function AboutSection({ reduced }: { reduced: boolean }) {
  return (
    <section
      id="about"
      className="bg-[#050505] px-[clamp(1.25rem,4vw,4rem)] py-[clamp(6rem,13vw,11rem)] max-[36rem]:py-[5.5rem]"
    >
      <div
        className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]"
        data-reveal
      >
        <span>01</span>
        <span>About me</span>
      </div>

      <h2 className="sr-only">About Sahil</h2>

      <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(18rem,.9fr)] items-start gap-[clamp(2rem,8vw,8rem)] pt-[clamp(3.5rem,8vw,7rem)] max-[50rem]:grid-cols-1 max-[50rem]:gap-14">
        {/* LEFT: summary + education. Stays pinned while the longer right column scrolls. */}
        <div className="grid min-w-0 gap-[clamp(2.5rem,5vw,4.5rem)] min-[50rem]:sticky min-[50rem]:top-24">
          <Summary reduced={reduced} />
          <EducationList items={EDUCATION} reduced={reduced} />
        </div>

        {/* RIGHT: photo + experience */}
        <div className="grid min-w-0 gap-[clamp(2rem,4vw,3.5rem)]">
          <AboutPhoto reduced={reduced} />
        </div>
      </div>

      <div className="pt-[clamp(3rem,8vw,6rem)] max-[50rem]:pt-14">
        <ExperienceList items={EXPERIENCE} reduced={reduced} />
      </div>
    </section>
  );
}