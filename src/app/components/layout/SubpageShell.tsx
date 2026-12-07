"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import SiteHeader from "../SiteHeader";
import { SignatureStage } from "../SignatureStage";
import Footer from "./Footer";

const noop = () => {};

/**
 * Shared monochrome shell for secondary routes (/blueprints, /articles, /privacy).
 * Skips the intro veil and lets clicking the header signature return home
 * while keeping MusicProvider audio uninterrupted across App Router navigation.
 */
export function SubpageShell({
  children,
  newsletter = false,
}: {
  children: ReactNode;
  newsletter?: boolean;
}) {
  const router = useRouter();
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const update = () => setHasScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-[100svh] flex-col bg-black">
      <SignatureStage
        skipIntro
        replayTrigger={0}
        headerActionLabel="Sahil Poonia — Return to home page"
        onIntroComplete={noop}
        onScrollToTop={() => router.push("/")}
      />
      <SiteHeader scrolled={hasScrolled} />
      <main
        id="main-content"
        className="flex flex-1 flex-col px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(7.5rem,12vh,10.5rem)] pb-[clamp(2.5rem,6vh,4.5rem)] max-[36rem]:px-4 max-[36rem]:pt-[5.25rem] max-[36rem]:pb-10"
      >
        {children}
      </main>
      <div className="px-[clamp(1.25rem,4vw,4rem)] max-[36rem]:px-4">
        <Footer handleBackToTop={scrollToTop} newsletter={newsletter} />
      </div>
    </div>
  );
}
