import Image from "next/image";
import Link from "next/link";
import { FEATURED_WRITING, PROJECTS } from "@/data/projects";
import { RightArrowIcon } from "./ProjectIcons";
import { ProjectsInteractiveGrid } from "./ProjectsInteractiveGrid";

/**
 * Server Component rendering the Projects section sized naturally to its grid content:
 * display heading + curated Articles & Blueprints on the left, and the 2x2 project grid on the right.
 */
export function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-label="Projects"
      className="bg-[#0a0a0a] px-[clamp(1.25rem,4vw,4rem)] py-[clamp(4.5rem,7vw,6.5rem)]"
    >
      <div
        className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-5 text-[.75rem] uppercase tracking-[.16em]"
        data-reveal
      >
        <span>02</span>
        <span>Projects</span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start lg:gap-8 xl:gap-12">
        {/* Left column: Larger two-line display headline + Favourite Articles & Blueprints directly underneath */}
        <div className="flex flex-col gap-7 sm:gap-9">
          <h2
            className="m-0 text-[clamp(2.85rem,5.5vw,6.2rem)] leading-[.83] tracking-[-.03em] uppercase max-[50rem]:text-[clamp(2.6rem,11vw,5.2rem)]"
            data-reveal
          >
            <span className="sr-only">My favourite work.</span>
            <span aria-hidden="true">
              <span className="whitespace-nowrap">My favourite</span>
              <br />
              <span className="whitespace-nowrap">
                w
                <Image
                  src="/eye.webp"
                  alt=""
                  width={500}
                  height={500}
                  sizes="(max-width: 36rem) 14vw, (max-width: 50rem) 14vw, 7vw"
                  className="inline-block size-[0.85em] align-[-0.12em] -mx-[0em] object-contain [mask-image:radial-gradient(circle_closest-side,black_50%,transparent_100%)]"
                />
                rk.
              </span>
            </span>
          </h2>

          <div
            className="w-full pt-5 lg:w-0 lg:min-w-full"
            data-reveal
          >


            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {FEATURED_WRITING.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex items-center justify-between gap-3 rounded-xl  px-3.5 py-2.5 no-underline transition-colors hover:border-white/35 hover:bg-white/[.05] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium tracking-[-.01em] text-white ">
                        {item.title}
                      </p>
                      <div className="flex items-center gap-2 text-xs  uppercase tracking-[.14em] text-[#8a8a8a] mt-1">
                        {item.meta && <span>{item.meta}</span>}
                      </div>

                    </div>
                    <svg
                      xmlns="http://w3.org"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 text-white/20 group-hover:text-white group-focus-visible:text-white"
                    >
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>


                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right column: 2x2 interactive project cards grid */}
        <div className="min-w-0">
          <ProjectsInteractiveGrid projects={PROJECTS} />
        </div>
      </div>
    </section>
  );
}
