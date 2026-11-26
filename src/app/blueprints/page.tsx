import type { Metadata } from "next";
import Link from "next/link";
import { SubpageShell } from "../components/layout/SubpageShell";
import { PROJECTS } from "@/data/projects";

export const metadata: Metadata = {
  title: "Blueprints",
  description:
    "System architecture notes and engineering blueprints by Sahil Poonia.",
  robots: { index: false, follow: true },
};

export default function BlueprintsPage() {
  return (
    <SubpageShell>
      <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]">
        <span>01</span>
        <span>Blueprints</span>
      </div>

      <section className="mt-[clamp(3rem,8vw,6rem)] max-w-3xl">
        <h1 className="m-0 text-[clamp(2.5rem,6vw,5.5rem)] leading-[.92] font-[650] tracking-[-.05em] uppercase">
          Architecture blueprints.
        </h1>
        <p className="mt-6 text-[clamp(.95rem,1.2vw,1.1rem)] leading-[1.6] text-[#aaa]">
          Detailed system diagrams and engineering write-ups for selected
          projects are currently being prepared. In the meantime, explore the
          featured work and technology stack on the main portfolio.
        </p>

        <ul className="mt-10 list-none border-t border-white/16 p-0">
          {PROJECTS.map((project) => (
            <li
              key={project.name}
              className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/16 py-5"
            >
              <span className="text-[clamp(1.2rem,2vw,1.7rem)] font-semibold tracking-[-.03em]">
                {project.number} — {project.name}
              </span>
              <span className="text-[.65rem] uppercase tracking-[.16em] text-[#8a8a8a]">
                {project.type} · {project.year}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/#projects"
            className="inline-flex min-h-11 items-center border border-white/30 px-5 text-[.62rem] uppercase tracking-[.15em] text-white no-underline transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            View projects on homepage
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center px-5 text-[.62rem] uppercase tracking-[.15em] text-[#aaa] no-underline transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            Back to home
          </Link>
        </div>
      </section>
    </SubpageShell>
  );
}
