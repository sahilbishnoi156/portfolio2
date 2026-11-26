"use client";

import DitherReveal from "@/components/originkit/ui/dither-reveal";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import { useHeroReadySignal } from "../home/HomeContext";
import { ErrorBoundary } from "../ui/ErrorBoundary";

export function HeroArt() {
  const prefersReducedMotion = useReducedMotionPreference();
  const markHeroReady = useHeroReadySignal();

  return (
    <ErrorBoundary
      onError={markHeroReady}
      fallback={
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/hero-image.png"
          alt="Monochrome detail of two hands reaching toward each other"
          className="block h-full w-full object-cover grayscale contrast-125"
        />
      }
    >
      <DitherReveal
        image={{
          src: "/hero-image.png",
          alt: "Monochrome detail of two hands reaching toward each other",
        }}
        wave={!prefersReducedMotion}
        onReady={markHeroReady}
      />
    </ErrorBoundary>
  );
}
