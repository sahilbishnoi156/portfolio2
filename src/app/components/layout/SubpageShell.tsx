"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import SiteHeader from "../SiteHeader";
import { SignatureStage } from "../SignatureStage";

const noop = () => {};

/**
 * Shared monochrome shell for secondary routes (/blueprints, /articles).
 * Skips the intro veil and lets clicking the header signature return home
 * while keeping MusicProvider audio uninterrupted across App Router navigation.
 */
export function SubpageShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const update = () => setHasScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <>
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
        className="flex min-h-[100svh] flex-1 flex-col bg-black px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(8rem,16vh,11rem)] pb-[clamp(3rem,8vh,6rem)]"
      >
        {children}
      </main>
    </>
  );
}
