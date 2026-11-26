"use client";

import Image from "next/image";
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
        <div className="relative h-full w-full">
          <Image
            src="/hero-image.avif"
            alt="Monochrome detail of two hands reaching toward each other"
            fill
            sizes="(max-width: 50rem) 100vw, 54vw"
            className="object-cover grayscale contrast-125"
          />
        </div>
      }
    >
      <DitherReveal
        image={{
          src: "/hero-image.avif",
          alt: "Monochrome detail of two hands reaching toward each other",
        }}
        wave={!prefersReducedMotion}
        onReady={markHeroReady}
      />
    </ErrorBoundary>
  );
}
