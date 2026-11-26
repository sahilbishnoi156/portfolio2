"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import { PROJECTS } from "@/data/projects";
import { SignatureStage } from "../SignatureStage";
import SiteHeader from "../SiteHeader";
import { HeroReadinessContext, ScrollToTopContext } from "./HomeContext";

const LineCursor = dynamic(() => import("../LineCursor"), { ssr: false });

gsap.registerPlugin(ScrollTrigger);

const HERO_READY_TIMEOUT_MS = 4500;
const emptySubscribe = () => () => {};

/**
 * Client-side experience controller for the homepage.
 * Accepts server-rendered section children so static content stays in React Server Components
 * while GSAP, Lenis, signature lifecycle, and header scroll state run strictly on the client.
 */
export function HomeExperience({ children }: { children: ReactNode }) {
  const [introComplete, setIntroComplete] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const prefersReducedMotion = useReducedMotionPreference();

  const markHeroReady = useCallback(() => {
    setHeroReady(true);
  }, []);

  // Guarantee the visitor is never trapped behind the loading veil on stalled networks
  useEffect(() => {
    const timer = setTimeout(() => {
      setHeroReady(true);
    }, HERO_READY_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);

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
    const lenis = new Lenis({
      duration: reduceMotion ? 0 : 1.1,
      smoothWheel: !reduceMotion,
    });
    lenis.scrollTo(0, { immediate: true, force: true });
    lenisRef.current = lenis;

    const update = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const revealItems = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      if (reduceMotion) {
        gsap.set(revealItems, { y: 0, opacity: 1 });
      } else {
        revealItems.forEach((item) => {
          gsap.fromTo(
            item,
            { y: 70, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1,
              ease: "power3.out",
              scrollTrigger: { trigger: item, start: "top 84%", once: true },
            },
          );
        });
      }
    });

    const mm = gsap.matchMedia();
    if (!reduceMotion) {
      mm.add("(min-width: 50rem)", () => {
        gsap.to("[data-project-track]", {
          xPercent: -(PROJECTS.length / (PROJECTS.length + 1)) * 100,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-project-section]",
            start: "top top",
            end: `+=${PROJECTS.length * 55}%`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
      });
    }

    return () => {
      mm.revert();
      ctx.revert();
      lenis.destroy();
      lenisRef.current = null;
      gsap.ticker.remove(update);
    };
  }, [introComplete, prefersReducedMotion]);

  useEffect(() => {
    const updateScrollState = () => setHasScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  }, [prefersReducedMotion]);

  // Apply inert ONLY after client hydration while intro veil is active (never in SSR HTML)
  const lockBackground = hydrated && !introComplete;

  return (
    <HeroReadinessContext.Provider value={markHeroReady}>
      <ScrollToTopContext.Provider value={scrollToTop}>
        <SignatureStage
          skipIntro={false}
          replayTrigger={0}
          heroReady={heroReady}
          onIntroComplete={() => setIntroComplete(true)}
          onScrollToTop={scrollToTop}
        />
        <SiteHeader scrolled={hasScrolled} inert={lockBackground} />

        <main id="main-content" inert={lockBackground}>
          {children}
        </main>
        <LineCursor />
      </ScrollToTopContext.Provider>
    </HeroReadinessContext.Provider>
  );
}
