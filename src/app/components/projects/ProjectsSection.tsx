import Image from "next/image";
import { PROJECTS } from "@/data/projects";
import type { CSSProperties } from "react";
import Link from "next/link";

const projectTrackStyle: CSSProperties & {
  "--project-track-width": string;
} = {
  "--project-track-width": `${(PROJECTS.length + 1) * 100}vw`,
};

/**
 * Server Component rendering the Projects section and project cards directly in SSR HTML.
 * Horizontal scroll pinning on desktop is enhanced progressively by HomeExperience via GSAP ScrollTrigger.
 */
export function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-label="Projects"
      className="h-[100svh] overflow-hidden bg-[#0a0a0a] max-[50rem]:h-auto max-[50rem]:overflow-visible"
      data-project-section
    >
      <div
        className="flex h-full w-[var(--project-track-width)] max-[50rem]:grid max-[50rem]:h-auto max-[50rem]:w-full max-[50rem]:grid-cols-1"
        style={projectTrackStyle}
        data-project-track
      >
        {/* Overview panel */}
        <article className="relative h-full flex-[0_0_100vw] border-r border-white/16 px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(6rem,11vh,8rem)] 
        pb-[clamp(2rem,5vh,4rem)] max-[50rem]:h-auto max-[50rem]:min-h-[32svh] max-[50rem]:w-full max-[50rem]:min-w-0 
        max-[50rem]:flex-[0_1_auto] max-[50rem]:px-[clamp(1.25rem,4vw,4rem)] max-[50rem]:pt-[clamp(5rem,10vh,6.5rem)] 
        max-[50rem]:pb-6">
          <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.75rem] uppercase tracking-[.16em]">
            <span>02</span>
            <span>Projects</span>
          </div>
          <h2
            className="mt-[7rem] text-[clamp(5rem,12vw,11rem)] leading-[.78] tracking-[-.02em] uppercase 
            max-[50rem]:mt-[clamp(2.5rem,7vh,4.5rem)] max-[50rem]:text-[clamp(5rem,15vw,9rem)] 
            max-[36rem]:text-[clamp(3.1rem,12vw,5rem)]"
            data-reveal
          >
            <span className="sr-only">A few projects.</span>
            <span aria-hidden="true">
              A few
              <br />
              <span className="whitespace-nowrap">
                pr
                <Image
                  src="/eye.webp"
                  alt=""
                  width={500}
                  height={500}
                  sizes="(max-width: 36rem) 14vw, (max-width: 50rem) 16vw, 11vw"
                  className="inline-block size-[0.85em] align-[-0.12em] -mx-[0em] object-contain [mask-image:radial-gradient(circle_closest-side,black_50%,transparent_100%)]"
                />
                jects.
              </span>
            </span>
          </h2>
        </article>

        {/* Data-driven project cards */}
        {PROJECTS.map((project) => (
          <article
            key={project.name}
            className="group relative grid h-full flex-[0_0_100vw] grid-rows-[2.75rem_minmax(11rem,1fr)_auto]
            gap-[1.1rem] border-r border-white/16 px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(6rem,11vh,8rem)]
            pb-[clamp(2rem,5vh,4rem)] max-[50rem]:h-auto max-[50rem]:min-h-[68svh] max-[50rem]:w-full
            max-[50rem]:min-w-0 max-[50rem]:flex-[0_1_auto] max-[50rem]:grid-rows-[2.75rem_minmax(14rem,1fr)_auto]
            max-[50rem]:gap-[.9rem] max-[50rem]:px-[clamp(1.25rem,4vw,4rem)] max-[50rem]:pt-[clamp(5rem,10vh,6rem)]
            max-[50rem]:pb-6 max-[36rem]:min-h-[62svh] max-[36rem]:grid-rows-[2.5rem_minmax(12rem,1fr)_auto]
            max-[36rem]:gap-3 max-[36rem]:pt-[clamp(4rem,9vh,5rem)] max-[36rem]:pb-5"
          >
            <div className="flex items-center justify-between border-t border-white/16 text-[.75rem] uppercase tracking-[.14em]">
              <span>{project.number}</span>
              {project.year && <span>{project.year}</span>}
            </div>

            <div
              className="relative min-h-0 overflow-hidden border border-white/20 bg-[#111] transition-[transform,filter] duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[.985] group-hover:brightness-[1.18] motion-reduce:transition-none"
              role="img"
              aria-label={`${project.name} interface preview`}
            >
              <div className="flex h-[2.625rem] items-center gap-[.45rem] border-b border-white/16 px-[.9rem] font-mono text-[.72rem] text-[#8a8a8a]">
                <i
                  aria-hidden="true"
                  className="aspect-square w-[.45rem] rounded-full border border-[#8a8a8a]"
                />
                <i
                  aria-hidden="true"
                  className="aspect-square w-[.45rem] rounded-full border border-[#8a8a8a]"
                />
                <i
                  aria-hidden="true"
                  className="aspect-square w-[.45rem] rounded-full border border-[#8a8a8a]"
                />
                <span className="ml-5">{project.name}</span>
              </div>
              <div
                aria-hidden="true"
                className="grid h-[calc(100%_-_2.625rem)] grid-cols-[18%_82%]"
              >
                <div className="border-r border-white/16 bg-[linear-gradient(90deg,#171717,#0d0d0d)]" />
                <div className="relative p-[6%]">
                  <div className="h-5 w-[35%] border border-[#777] shadow-[5.6rem_0_0_-1px_#777]" />
                  <div className="absolute inset-[28%_auto_auto_16%] flex h-[38%] w-[64%] items-end gap-[8%] border-b border-l border-[#777] px-[6%]">
                    <i className="block h-[35%] w-[12%] bg-[#777]" />
                    <i className="block h-[58%] w-[12%] bg-[#777]" />
                    <i className="block h-[82%] w-[12%] bg-[#777]" />
                    <i className="block h-[68%] w-[12%] bg-[#777]" />
                    <i className="block h-[96%] w-[12%] bg-[#777]" />
                  </div>
                  <div className="absolute right-[5%] top-[32%] h-[9%] w-[28%] border border-[#555]" />
                  <div className="absolute right-[5%] top-[47%] h-[18%] w-[28%] border border-[#555]" />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/16 pt-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 max-[50rem]:flex-col max-[50rem]:items-start">
                <h3 className="m-0 text-[clamp(1.8rem,3vw,3rem)] tracking-[-.04em] max-[50rem]:text-[clamp(1.6rem,6vw,2.5rem)]">
                  {project.name}
                </h3>
                <p className="m-0 text-[.75rem] uppercase tracking-[.14em] text-[#aaa]">
                  {project.type}
                </p>
              </div>

              <ul
                aria-label={`${project.name} technologies`}
                className="m-0 flex list-none flex-wrap gap-1.5 p-0"
              >
                {project.technologies.map((technology) => (
                  <li
                    key={technology}
                    className="border border-white/16 px-2.5 py-1 text-[.7rem] uppercase tracking-[.1em] text-[#aaa]"
                  >
                    {technology}
                  </li>
                ))}
              </ul>

              <ul className="m-0 list-disc space-y-1 pl-4 text-[clamp(.82rem,.95vw,.95rem)] leading-[1.45] text-[#aaa]">
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>

              <ul
                aria-label={`${project.name} project links`}
                className="m-0 flex list-none flex-wrap gap-2 p-0"
              >
                {project.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.name} ${link.label} (opens in a new tab)`}
                      className="inline-flex min-h-9 items-center gap-2 border border-white/24 px-3.5 text-[.75rem] uppercase tracking-[.14em] text-white no-underline transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 motion-reduce:transition-none"
                    >
                      {link.label}
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
