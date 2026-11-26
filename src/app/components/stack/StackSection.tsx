import TechGrid from "./TechGrid";

/**
 * Server Component rendering the Tech Stack section header alongside the interactive TechGrid island.
 */
export function StackSection() {
  return (
    <section
      id="stack"
      aria-label="Technologies and tools"
      className="min-h-[100svh] bg-[#050505] px-[clamp(1.25rem,4vw,4rem)] py-[clamp(6rem,13vw,11rem)] max-[36rem]:py-[5.5rem]"
    >
      <div
        className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]"
        data-reveal
      >
        <span>03</span>
        <span>Tools I use</span>
      </div>
      <TechGrid />
    </section>
  );
}
