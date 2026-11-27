import { preload } from "react-dom";
import FlickerText from "../FlickerText";
import SocialLinks from "../SocialLinks";
import { OPEN_TO_ROLES } from "@/data/about";
import { RESUME_URL } from "@/data/site";
import { AmazonLogo } from "./AmazonLogo";
import { HeroArt } from "./HeroArt";

/**
 * Server Component rendering the Hero section semantic HTML, typography, and CTA.
 * Interactive islands (FlickerText, SocialLinks, HeroArt WebGL) hydrate independently.
 */
export function HeroSection() {
  preload("/hero-image.avif", { as: "image" });

  return (
    <section
      className="relative grid min-h-[100svh] grid-cols-[minmax(0,.92fr)_minmax(0,1.08fr)] items-center gap-[clamp(2rem,5vw,6rem)] overflow-hidden bg-[radial-gradient(ellipse_at_74%_48%,rgba(255,255,255,.05),transparent_34%),#000] px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(7rem,14vh,10rem)] pb-[clamp(5rem,10vh,7rem)] max-[50rem]:grid-cols-1 max-[50rem]:gap-12 max-[50rem]:pb-24 max-[36rem]:min-h-[100svh] max-[36rem]:gap-8 max-[36rem]:pt-24"
      aria-labelledby="hero-title"
    >
      {/* Background architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-10 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:8vw_8vw] [mask-image:linear-gradient(to_bottom,transparent_4%,#000_30%,transparent_92%)]"
        aria-hidden="true"
      />

      {/* Primary copy column */}
      <div className="relative z-[2] max-[50rem]:max-w-[45rem]">
        <div className="mb-[clamp(1.25rem,3vh,2rem)] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[clamp(.72rem,.88vw,.82rem)] uppercase leading-relaxed tracking-[.2em] text-[#bbb] max-[36rem]:max-w-96">
          <span>Based in Rajasthan, India</span>
          <span className="inline-flex items-center gap-3 text-white">
            <i
              aria-hidden="true"
              className="block size-1.5 animate-pulse rounded-full bg-white motion-reduce:animate-none"
            />
            {OPEN_TO_ROLES}
          </span>
        </div>
        <h1 className="sr-only" id="hero-title">
          Sahil Poonia — Software and AI Engineer
        </h1>
        <h2 className="mt-[clamp(1.1rem,3vh,2rem)] max-w-[17ch] text-[clamp(2rem,3.8vw,5.25rem)] leading-[.9] font-[650]  uppercase max-[50rem]:max-w-[14ch] max-[50rem]:text-[clamp(2.8rem,9.5vw,5.25rem)] max-[36rem]:max-w-[12ch] max-[36rem]:text-[clamp(1.85rem,9vw,3rem)]">
          <FlickerText text="I'm Software & AI Engineer." />
        </h2>
        <p className="mt-3 max-w-xl text-[clamp(.92rem,1.15vw,1.1rem)] leading-[1.6] text-[#fcfcfc] max-[36rem]:max-w-md">
          Former <AmazonLogo /> SDE building scalable software, AI-enabled
          solutions and products worth coming back to.
          <span className="block text-[#777777]">— for people with{" "}
            <span className="font-bold text-white">TASTE.</span>
          </span>
        </p>

        <div className="mt-[clamp(1.5rem,4vh,2.5rem)] flex flex-wrap items-center gap-[clamp(.65rem,1.4vw,1.1rem)]">
          <a
            href={RESUME_URL}
            aria-label="Download Sahil Poonia's resume"
            className="group inline-flex min-h-[clamp(2.75rem,4.4vw,3.5rem)] items-center gap-3 border border-white/30 px-[clamp(.95rem,1.6vw,1.35rem)] text-[.75rem] uppercase tracking-[.14em] text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem] motion-reduce:transition-none"
          >
            <span>Download resume</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="size-4 transition-transform duration-300 group-hover:translate-y-1 motion-reduce:transition-none"
            >
              <path
                d="M10 2.5v10m0 0 4-4m-4 4-4-4M3 14.5v2h14v-2"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <SocialLinks />
        </div>
      </div>

      {/* Hero interactive WebGL dither artwork */}
      <div
        className="absolute top-0 right-0 z-[1] isolate h-[100svh] w-[54%] overflow-hidden bg-black max-[50rem]:inset-0 max-[50rem]:h-[100svh] max-[50rem]:w-full"
        role="img"
        aria-label="Interactive monochrome detail of two hands reaching toward each other, from Michelangelo's The Creation of Adam. Move or touch across it to reveal the image."
      >
        <HeroArt />
      </div>

      {/* Mobile legibility gradient overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-transparent max-[50rem]:bg-[linear-gradient(90deg,rgba(0,0,0,.98),rgba(0,0,0,.72)_46%,transparent)]"
        aria-hidden="true"
      />

      {/* Scroll indicator */}
      <div
        className="absolute bottom-6 left-[clamp(1.25rem,4vw,4rem)] z-[2] flex items-center gap-3 text-[.72rem] uppercase tracking-[.16em] max-[50rem]:bottom-6"
        aria-hidden="true"
      >
        <span>Scroll to explore</span>
        <i className="block h-px w-[3.25rem] origin-left animate-pulse bg-white motion-reduce:animate-none" />
      </div>
    </section>
  );
}
