"use client";

import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Lenis from "lenis";
import AppearText from "@/components/originkit/ui/appear-text";
import DitherReveal from "@/components/originkit/ui/dither-reveal";
import LineCursor from "./components/LineCursor";
import { SignatureStage } from "./components/SignatureStage";
import { projects, tech } from "./data";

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

const RubberSpheres = dynamic(() => import("./components/RubberSpheres"), {
  ssr: false,
  loading: () => <div className="absolute inset-0" aria-hidden="true" />,
});

export default function Home() {
  const [introComplete, setIntroComplete] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    () => false,
  );

  useEffect(() => {
    const reduceMotion = prefersReducedMotion;
    const lenis = new Lenis({ duration: reduceMotion ? 0 : 1.1, smoothWheel: !reduceMotion });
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
  }, [prefersReducedMotion]);

  const scrollToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <LineCursor />
      <SignatureStage
        skipIntro={false}
        replayTrigger={0}
        onIntroComplete={() => setIntroComplete(true)}
        onScrollToTop={scrollToTop}
      />
      <header
        className="fixed inset-x-0 top-0 z-40 grid h-[clamp(4.5rem,9vh,6rem)] grid-cols-[minmax(5rem,1fr)_auto] items-center px-[clamp(1.25rem,4vw,4rem)] mix-blend-difference"
        inert={!introComplete}
      >
        <div id="signature-header-anchor" className="h-10 w-[clamp(5.5rem,8vw,7rem)] max-[36rem]:w-[clamp(4.5rem,18vw,5.5rem)]" aria-hidden="true" />
        <nav className="flex justify-self-end gap-[clamp(1.1rem,3vw,3rem)] text-[clamp(.625rem,.8vw,.75rem)] uppercase tracking-[.16em] max-[36rem]:gap-[clamp(.5rem,3vw,1.4rem)]" aria-label="Primary navigation">
          <a className="relative no-underline after:absolute after:inset-x-0 after:-bottom-[.4rem] after:h-px after:origin-right after:scale-x-0 after:bg-white after:content-[''] after:transition-transform after:duration-[350ms] hover:after:origin-left hover:after:scale-x-100 focus-visible:after:origin-left focus-visible:after:scale-x-100 motion-reduce:after:transition-none" href="#about">About</a>
          <a className="relative no-underline after:absolute after:inset-x-0 after:-bottom-[.4rem] after:h-px after:origin-right after:scale-x-0 after:bg-white after:content-[''] after:transition-transform after:duration-[350ms] hover:after:origin-left hover:after:scale-x-100 focus-visible:after:origin-left focus-visible:after:scale-x-100 motion-reduce:after:transition-none" href="#projects">Work</a>
          <a className="relative no-underline after:absolute after:inset-x-0 after:-bottom-[.4rem] after:h-px after:origin-right after:scale-x-0 after:bg-white after:content-[''] after:transition-transform after:duration-[350ms] hover:after:origin-left hover:after:scale-x-100 focus-visible:after:origin-left focus-visible:after:scale-x-100 motion-reduce:after:transition-none" href="#contact">Contact</a>
        </nav>
      </header>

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
              Full-stack developer · Based in Rajasthan, India
            </p>
            <h1 className="m-0 min-h-[clamp(4.5rem,10vw,8.5rem)]" id="hero-title"><span className="sr-only">Sahil</span><span id="signature-hero-anchor" className="block w-[clamp(13rem,34vw,26rem)] [aspect-ratio:2.8]" aria-hidden="true" /></h1>
            <h2 className="mt-[clamp(1.1rem,3vh,2rem)] max-w-[16ch] text-[clamp(2rem,3.8vw,5.25rem)] leading-[.88] font-[650] tracking-[-.075em] uppercase max-[50rem]:max-w-[12ch] max-[50rem]:text-[clamp(3.4rem,11vw,6rem)] max-[36rem]:max-w-[10ch] max-[36rem]:text-[clamp(1.8rem,10vw,3.2rem)]">
              I&apos;m a full-stack developer.
            </h2>
            <p className="mt-[clamp(1.5rem,4vh,2.5rem)] max-w-[34rem] text-[clamp(.9rem,1.15vw,1.1rem)] leading-[1.7] text-[#aaa] max-[36rem]:max-w-[28rem]">
              I work with JavaScript and TypeScript, mostly using React, Next.js,
              and Node.js. I&apos;m looking to join a company&apos;s engineering team.
            </p>
            <div className="mt-[clamp(1.5rem,4vh,2.5rem)] flex flex-wrap gap-[clamp(.75rem,1.6vw,1.5rem)] max-[36rem]:gap-y-[.7rem]">
              <a className="inline-flex min-h-11 items-center gap-5 border-b border-white/16 py-[.7rem] text-[clamp(.625rem,.8vw,.75rem)] uppercase tracking-[.1em] text-white no-underline transition-[color,border-color] duration-300 hover:border-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem] motion-reduce:transition-none max-[36rem]:gap-[.6rem] max-[36rem]:text-[.55rem]" href="#projects">
                See my work <span className="text-base" aria-hidden="true">↓</span>
              </a>
              <a className="inline-flex min-h-11 items-center gap-5 border-b border-white/16 py-[.7rem] text-[clamp(.625rem,.8vw,.75rem)] uppercase tracking-[.1em] text-[#aaa] no-underline transition-[color,border-color] duration-300 hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem] motion-reduce:transition-none max-[36rem]:gap-[.6rem] max-[36rem]:text-[.55rem]" href="#about">
                About me <span className="text-base" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <div
            className="absolute top-0 right-0 z-[1] isolate h-[100svh] w-[54%] overflow-hidden bg-black max-[50rem]:inset-0 max-[50rem]:h-[100svh] max-[50rem]:w-full"
            role="img"
            aria-label="Interactive monochrome detail of two hands reaching toward each other, from Michelangelo's The Creation of Adam. Move or touch across it to reveal the image."
          >
            <DitherReveal
              image={{
                src: "/iamge.png",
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

        <section id="about" className="bg-[#050505] px-[clamp(1.25rem,4vw,4rem)] py-[clamp(6rem,13vw,11rem)] max-[36rem]:py-[5.5rem]">
          <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]" data-reveal>
            <span>01</span><span>About me</span>
          </div>
          <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(15rem,.85fr)] items-center gap-[clamp(2rem,8vw,8rem)] pt-[clamp(3.5rem,8vw,7rem)] max-[50rem]:grid-cols-1 max-[50rem]:gap-14">
            <div className="grid min-w-0 gap-[clamp(1.5rem,3vw,2.5rem)]" data-reveal>
              <h2 className="sr-only">About Sahil</h2>
              {prefersReducedMotion ? (
                <p className="m-0 text-[clamp(2rem,5vw,4.5rem)] leading-none font-semibold tracking-[-.06em]">I&apos;m Sahil — a creative developer.</p>
              ) : (
                <div className="h-[clamp(8rem,16vw,14rem)] w-full overflow-hidden border border-white/16 bg-[#050505] max-[50rem]:h-[clamp(8rem,24vw,12rem)]" aria-hidden="true">
                  <AppearText
                    text="ABOUT ME"
                    fontClassName="font-[Arial,Helvetica,sans-serif] text-[clamp(2rem,5vw,4.5rem)] leading-none font-semibold tracking-[-.06em] text-center"
                    textClassName="text-white"
                    backgroundClassName="bg-[#050505]"
                    rowCount={3}
                    repeatCount={3}
                    rowGap={10}
                    wordGap={16}
                    expandDurationSec={1.1}
                    holdDurationSec={1.2}
                    horizontalShiftPx={32}
                    zoomScalePct={110}
                  />
                </div>
              )}
              <p className="m-0 max-w-[54rem] text-[clamp(1rem,1.6vw,1.35rem)] leading-[1.7] tracking-[-.02em] text-[#aaa]">
                I&apos;m Sahil, a full-stack developer based in India. I work across
                interfaces, APIs, and databases. Outside work, I play guitar and
                skateboard. I&apos;m looking for a software engineering role with a company team.
              </p>
            </div>
            <div className="relative min-h-[clamp(22rem,42vw,35rem)] overflow-hidden border border-white/16 bg-[radial-gradient(circle_at_50%_42%,#777_0_6%,#222_7%_19%,transparent_20%),linear-gradient(135deg,#111,#050505)] max-[50rem]:min-h-[clamp(20rem,65vw,32rem)] max-[36rem]:min-h-96" data-reveal>
              <div className="absolute bottom-[12%] left-[23%] h-[72%] w-[54%] rounded-[48%_48%_18%_18%] border border-white/10 bg-[radial-gradient(ellipse_at_50%_20%,#555_0_12%,#161616_13%_58%,#050505_59%)] grayscale">
                <span className="absolute left-[27%] top-[5%] h-[38%] w-[46%] rounded-[48%] bg-[linear-gradient(135deg,#aaa,#282828)] shadow-[inset_-1.8rem_-.6rem_1.8rem_#111]" />
              </div>
              <div className="absolute inset-x-[1.1rem] bottom-4 flex justify-between gap-2 text-[.58rem] uppercase tracking-[.1em] text-[#aaa] max-[36rem]:text-[.48rem]">
                <span>Based in India</span><span>Remote / Worldwide</span>
              </div>
            </div>
          </div>
        </section>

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
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(15rem,.5fr)] items-end gap-[clamp(1.5rem,5vw,5rem)] pt-[clamp(3rem,7vw,6rem)] max-[50rem]:grid-cols-1 max-[50rem]:gap-5">
            <h2 className="m-0 text-[clamp(3rem,7vw,7rem)] leading-[.88] tracking-[-.07em] uppercase max-[36rem]:text-[clamp(2rem,8vw,3rem)]" data-reveal>
              The tools<br />I use.
            </h2>
            <p className="m-0 max-w-[27rem] text-[clamp(.9rem,1.1vw,1.1rem)] leading-[1.7] text-[#aaa]" data-reveal>
              I also use NestJS, MongoDB, PostgreSQL, AWS, Docker, and Git.
            </p>
          </div>
          <div
            className="relative mt-[clamp(2rem,6vw,5rem)] h-[clamp(24rem,58vw,43rem)] overflow-hidden border border-white/16 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,.08),transparent_60%),repeating-linear-gradient(0deg,transparent_0_4.9rem,rgba(255,255,255,.04)_5rem),repeating-linear-gradient(90deg,transparent_0_4.9rem,rgba(255,255,255,.04)_5rem)] max-[50rem]:h-[clamp(25rem,80vw,36rem)] max-[36rem]:h-[28rem]"
            aria-label="Interactive technology constellation"
          >
            <RubberSpheres labels={tech} />
            <ul className="sr-only" aria-label="Technologies">
              {tech.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </section>

        <section className="min-h-[100svh] bg-black px-[clamp(1.25rem,4vw,4rem)] py-[clamp(6rem,13vw,11rem)] max-[36rem]:py-[5.5rem]">
          <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]" data-reveal>
            <span>04</span><span>Outside work</span>
          </div>
          <div className="pt-[clamp(2.5rem,6vw,5rem)]">
            {["Playing guitar", "Skateboarding", "Following startups and technology"].map((item) => (
              <p
                className="m-0 flex justify-between gap-4 border-b border-white/16 py-[clamp(.7rem,1.5vw,1.2rem)] text-[clamp(3.2rem,8vw,7.5rem)] leading-none tracking-[-.07em] uppercase transition-[padding,color] duration-300 hover:pl-[3vw] hover:text-[#777] motion-reduce:transition-none max-[36rem]:gap-[.4rem] max-[36rem]:text-[clamp(1.5rem,8vw,3rem)]"
                data-reveal
                key={item}
              >
                {item}<sup className="text-[.75rem] tracking-normal">↗</sup>
              </p>
            ))}
          </div>
        </section>

        <section
          id="contact"
          className="relative flex min-h-[100svh] flex-col justify-center bg-[radial-gradient(circle_at_70%_45%,#1a1a1a_0,#080808_24%,#000_58%)] px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(7rem,14vh,10rem)] pb-[clamp(6rem,11vh,8rem)]"
        >
          <div
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0,transparent_.2rem,rgba(255,255,255,.12)_.25rem)] opacity-[.12] [mask-image:radial-gradient(circle_at_center,#000,transparent_70%)]"
            aria-hidden="true"
          />
          <p className="mb-[clamp(1.5rem,4vh,2.5rem)] text-[.65rem] uppercase tracking-[.18em] text-[#999]" data-reveal>
            For hiring teams
          </p>
          <a
            className="relative z-[2] max-w-[70rem] text-[clamp(3.5rem,9vw,9rem)] leading-[.88] font-bold tracking-[-.075em] uppercase no-underline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem] max-[36rem]:text-[clamp(1.5rem,9vw,3rem)]"
            href="mailto:hello@sahil.dev"
            aria-label="Email Sahil about a software engineering role"
            data-reveal
          >
            I&apos;m looking for<br />an engineering role.
            <span className="ml-6 inline-block align-top text-[.45em] transition-transform duration-300 hover:translate-x-3 hover:-translate-y-3 motion-reduce:transition-none max-[36rem]:ml-2">Email me ↗</span>
          </a>
          <footer className="absolute inset-x-[clamp(1.25rem,4vw,4rem)] bottom-8 flex justify-between gap-4 border-t border-white/16 pt-[1.1rem] text-[.58rem] uppercase tracking-[.12em] text-[#888] max-[36rem]:bottom-5 max-[36rem]:text-[.5rem]">
            <span>© 2026 Sahil</span>
            <div className="flex gap-[clamp(.8rem,2.5vw,2rem)]">
              <a className="no-underline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem]" href="#">LinkedIn</a>
              <a className="no-underline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem]" href="#">GitHub</a>
              <a className="no-underline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem]" href="#">Email</a>
            </div>
          </footer>
        </section>
      </main>
    </>
  );
}
