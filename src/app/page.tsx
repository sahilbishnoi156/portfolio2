"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Lenis from "lenis";
import DitherReveal from "@/components/originkit/ui/dither-reveal";
import SocialLinks from "./components/SocialLinks";
import FlickerText from "./components/FlickerText";
import { SignatureStage } from "./components/SignatureStage";
import { projects } from "./data";
import { AboutSection } from "./components/AboutSection";
import TechGrid from "./components/TechGrid";
import OutsideWork from "./components/OutsideWork";
import Contact from "./components/ContactSection";
import SiteHeader from "./components/SiteHeader";

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export default function Home() {
  const [introComplete, setIntroComplete] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    () => false,
  );

  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, behavior: "instant" });

    return () => {
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  useEffect(() => {
    if (!introComplete) return;

    const reduceMotion = prefersReducedMotion;
    const lenis = new Lenis({ duration: reduceMotion ? 0 : 1.1, smoothWheel: !reduceMotion });
    lenis.scrollTo(0, { immediate: true, force: true });
    lenisRef.current = lenis;
    const update = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const revealItems = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    if (reduceMotion) {
      gsap.set(revealItems, { y: 0, opacity: 1 });
    } else {
      revealItems.forEach((item) => {
        gsap.fromTo(item, { y: 70, opacity: 0 }, {
          y: 0, opacity: 1, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: item, start: "top 84%", once: true },
        });
      });
    }

    if (!reduceMotion && window.matchMedia("(min-width: 50rem)").matches) {
      gsap.to("[data-project-track]", {
        xPercent: -80, ease: "none",
        scrollTrigger: { trigger: "[data-project-section]", start: "top top", end: "+=220%", pin: true, scrub: 1 },
      });
    }

    return () => {
      lenis.destroy();
      lenisRef.current = null;
      gsap.ticker.remove(update);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [introComplete, prefersReducedMotion]);

  useEffect(() => {
    const updateScrollState = () => setHasScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  const scrollToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <SignatureStage
        skipIntro={false}
        replayTrigger={0}
        onIntroComplete={() => setIntroComplete(true)}
        onScrollToTop={scrollToTop}
      />
      <SiteHeader scrolled={hasScrolled} inert={!introComplete} />

      <main inert={!introComplete}>
        <section
          className="relative grid min-h-[100svh] grid-cols-[minmax(0,.92fr)_minmax(0,1.08fr)] items-center gap-[clamp(2rem,5vw,6rem)] overflow-hidden bg-[radial-gradient(ellipse_at_74%_48%,rgba(255,255,255,.05),transparent_34%),#000] px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(7rem,14vh,10rem)] pb-[clamp(5rem,10vh,7rem)] max-[50rem]:grid-cols-1 max-[50rem]:gap-12 max-[50rem]:pb-24 max-[36rem]:min-h-[100svh] max-[36rem]:gap-8 max-[36rem]:pt-24"
          aria-labelledby="hero-title"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-10 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:8vw_8vw] [mask-image:linear-gradient(to_bottom,transparent_4%,#000_30%,transparent_92%)]"
            aria-hidden="true"
          />

          <div className="relative z-[2] max-[50rem]:max-w-[45rem]">
            <p className="mb-[clamp(1.25rem,3vh,2rem)]  text-[clamp(.625rem,.8vw,.75rem)] uppercase leading-relaxed tracking-[.22em] text-[#bbb] max-[36rem]:max-w-96">
              Based in Rajasthan, India
            </p>
            <h1 className="sr-only" id="hero-title">Sahil Poonia</h1>
            <h2 className="mt-[clamp(1.1rem,3vh,2rem)] max-w-[16ch] text-[clamp(2rem,3.8vw,5.25rem)] leading-[.88] font-[650] tracking-[-.075em] uppercase max-[50rem]:max-w-[12ch] max-[50rem]:text-[clamp(3.4rem,11vw,6rem)] max-[36rem]:max-w-[10ch] max-[36rem]:text-[clamp(1.8rem,10vw,3.2rem)]">
              <FlickerText
                text="I'm a full-stack developer."
                reducedMotion={prefersReducedMotion}
              />
            </h2>
            <p className="mt-2 max-w-[34rem] text-[clamp(.9rem,1.15vw,1.1rem)]  text-[#aaa] max-[36rem]:max-w-[28rem]">
              I work with JavaScript and TypeScript, mostly using React, Next.js,
              and Node.js. I&apos;m looking to join a company&apos;s engineering team.
            </p>

            <div className="mt-[clamp(1.5rem,4vh,2.5rem)] flex flex-wrap items-center gap-[clamp(.65rem,1.4vw,1.1rem)]">
              <a
                href="https://drive.google.com/uc?export=download&id=1S0CW7B-gdtEskTtUwHtRT_-R2OBvfCh7"
                aria-label="Download Sahil Poonia's resume"
                className="group inline-flex min-h-[clamp(2.75rem,4.4vw,3.5rem)] items-center gap-3 border border-white/30 px-[clamp(.9rem,1.5vw,1.25rem)] text-[.62rem] uppercase tracking-[.15em] text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem] motion-reduce:transition-none"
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
          <div
            className="absolute top-0 right-0 z-[1] isolate h-[100svh] w-[54%] overflow-hidden bg-black max-[50rem]:inset-0 max-[50rem]:h-[100svh] max-[50rem]:w-full"
            role="img"
            aria-label="Interactive monochrome detail of two hands reaching toward each other, from Michelangelo's The Creation of Adam. Move or touch across it to reveal the image."
          >
            <DitherReveal
              image={{
                src: "/hero-image.png",
                alt: "Monochrome detail of two hands reaching toward each other",
              }}
              wave={!prefersReducedMotion}
            />
          </div>
          <div
            className="pointer-events-none absolute inset-0 z-[1] bg-transparent max-[50rem]:bg-[linear-gradient(90deg,rgba(0,0,0,.98),rgba(0,0,0,.72)_46%,transparent)]"
            aria-hidden="true"
          />
          <div className="absolute bottom-6 left-[clamp(1.25rem,4vw,4rem)] z-[2] flex items-center gap-3 text-[.6rem] uppercase tracking-[.18em] max-[50rem]:bottom-6" aria-hidden="true">
            <span>Scroll to explore</span>
            <i className="block h-px w-[3.25rem] origin-left animate-pulse bg-white motion-reduce:animate-none" />
          </div>
        </section>

        <AboutSection reduced={!!prefersReducedMotion} />

        <section id="projects" className="h-[100svh] overflow-hidden bg-[#0a0a0a] max-[50rem]:h-auto max-[50rem]:overflow-visible" data-project-section>
          <div className="flex h-full w-[500vw] max-[50rem]:grid max-[50rem]:h-auto max-[50rem]:w-full max-[50rem]:grid-cols-1" data-project-track>
            <article className="relative h-full flex-[0_0_100vw] border-r border-white/16 px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(6rem,11vh,8rem)] pb-[clamp(2rem,5vh,4rem)] max-[50rem]:h-auto max-[50rem]:min-h-[70svh] max-[50rem]:w-full max-[50rem]:min-w-0 max-[50rem]:flex-[0_1_auto] max-[50rem]:px-[clamp(1.25rem,4vw,4rem)] max-[50rem]:pt-28 max-[50rem]:pb-8">
              <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]">
                <span>02</span><span>Projects</span>
              </div>
              <h2 className="mt-[18vh] text-[clamp(5rem,12vw,11rem)] leading-[.78] tracking-[-.07em] uppercase max-[50rem]:mt-[15vh] max-[50rem]:text-[clamp(5rem,15vw,9rem)] max-[36rem]:text-[clamp(3.1rem,12vw,5rem)]" data-reveal>
                A few<br />projects.
              </h2>
            </article>
            {projects.map((project, index) => (
              <article className="group relative grid h-full flex-[0_0_100vw] grid-rows-[2.75rem_1fr_5.6rem] gap-[1.1rem] border-r border-white/16 px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(6rem,11vh,8rem)] pb-[clamp(2rem,5vh,4rem)] max-[50rem]:h-auto max-[50rem]:min-h-[78svh] max-[50rem]:w-full max-[50rem]:min-w-0 max-[50rem]:flex-[0_1_auto] max-[50rem]:grid-rows-[2.75rem_minmax(18rem,1fr)_5.5rem] max-[50rem]:px-[clamp(1.25rem,4vw,4rem)] max-[50rem]:pt-28 max-[50rem]:pb-8 max-[36rem]:min-h-[72svh] max-[36rem]:grid-rows-[2.5rem_minmax(15rem,1fr)_5.5rem]" key={project.name}>
                <div className="flex items-center justify-between border-t border-white/16 text-[.625rem] uppercase tracking-[.14em]">
                  <span>{project.number}</span><span>{project.year}</span>
                </div>
                <div className="relative min-h-0 overflow-hidden border border-white/20 bg-[#111] transition-[transform,filter] duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[.985] group-hover:brightness-[1.18] motion-reduce:transition-none" role="img" aria-label={`${project.name} interface preview`}>
                  <div className="flex h-[2.625rem] items-center gap-[.45rem] border-b border-white/16 px-[.9rem] font-mono text-[.56rem] text-[#777]">
                    <i className="aspect-square w-[.45rem] rounded-full border border-[#777]" />
                    <i className="aspect-square w-[.45rem] rounded-full border border-[#777]" />
                    <i className="aspect-square w-[.45rem] rounded-full border border-[#777]" />
                    <span className="ml-5">{project.name}</span>
                  </div>
                  <div className="grid h-[calc(100%_-_2.625rem)] grid-cols-[18%_82%]">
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
                <div className="flex items-center justify-between border-t border-white/16 text-[.625rem] uppercase tracking-[.14em] max-[50rem]:flex-col max-[50rem]:items-start max-[50rem]:justify-center max-[50rem]:gap-[.4rem]">
                  <h3 className="m-0 text-[clamp(1.8rem,3vw,3rem)] tracking-[-.04em] max-[50rem]:text-[clamp(1.6rem,6vw,2.5rem)]">{project.name}</h3>
                  <p className="text-[#aaa] max-[36rem]:m-0 max-[36rem]:text-[.58rem]">{project.type}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="stack" className="min-h-[100svh] bg-[#050505] px-[clamp(1.25rem,4vw,4rem)] py-[clamp(6rem,13vw,11rem)] max-[36rem]:py-[5.5rem]">
          <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]" data-reveal>
            <span>03</span><span>Tools I use</span>
          </div>
          <TechGrid reduced={!!prefersReducedMotion} />
        </section>

        <OutsideWork reduced={!!prefersReducedMotion} />
        <Contact onBackToTop={scrollToTop} />
      </main>
    </>
  );
}
