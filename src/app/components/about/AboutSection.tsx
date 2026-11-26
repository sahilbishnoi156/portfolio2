import { EDUCATION, EXPERIENCE } from "@/data/about";
import { AboutPhoto, AboutSummary, EducationList, ExperienceList } from "./AboutMotion";

/**
 * Server Component wrapper for the About section.
 * Data lives in server scope; interactive accordion, parallax, and reveal animations
 * run inside focused Client Components.
 */
export function AboutSection({ hasPhoto }: { hasPhoto: boolean }) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-[#050505] px-[clamp(1.25rem,4vw,4rem)] py-[clamp(6rem,13vw,11rem)] max-[36rem]:py-[5.5rem]"
    >
      <div
        className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]"
        data-reveal
      >
        <span>01</span>
        <span>About me</span>
      </div>

      <h2 id="about-heading" className="sr-only">
        About Sahil Poonia
      </h2>

      <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(18rem,.9fr)] items-start gap-[clamp(2rem,8vw,8rem)] pt-[clamp(3.5rem,8vw,7rem)] max-[50rem]:grid-cols-1 max-[50rem]:gap-14">
        {/* LEFT: summary + education. Stays pinned while the right column scrolls. */}
        <div className="grid min-w-0 gap-[clamp(2.5rem,5vw,4.5rem)] min-[50rem]:sticky min-[50rem]:top-24">
          <AboutSummary />
          <EducationList items={EDUCATION} />
        </div>

        {/* RIGHT: photo */}
        <div className="grid min-w-0 gap-[clamp(2rem,4vw,3.5rem)]">
          <AboutPhoto hasPhoto={hasPhoto} />
        </div>
      </div>

      <div className="pt-[clamp(3rem,8vw,6rem)] max-[50rem]:pt-14">
        <ExperienceList items={EXPERIENCE} />
      </div>
    </section>
  );
}
