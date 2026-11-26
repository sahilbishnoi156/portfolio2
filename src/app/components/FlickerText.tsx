"use client";

import { Fragment, useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";

interface FlickerTextProps {
  text: string;
  reducedMotion?: boolean;
}

export default function FlickerText({
  text,
  reducedMotion,
}: FlickerTextProps) {
  const prefersReduced = useReducedMotionPreference();
  const isReduced = reducedMotion ?? prefersReduced;

  const containerRef = useRef<HTMLSpanElement | null>(null);
  const glyphRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const glyphs = glyphRefs.current.filter(
      (el): el is HTMLSpanElement => el !== null,
    );
    if (isReduced || glyphs.length === 0) {
      gsap.set(glyphs, { opacity: 1 });
      return;
    }

    let inView = true;
    const timelines: gsap.core.Timeline[] = [];

    const ctx = gsap.context(() => {
      glyphs.forEach((glyph, index) => {
        const tl = gsap
          .timeline({
            delay: (index % 9) * 0.31,
            repeat: -1,
            repeatDelay: 5.6 + (index % 7) * 0.12,
          })
          .to(glyph, { opacity: 0.28, duration: 0.08, ease: "steps(1)" })
          .to(glyph, { opacity: 1, duration: 0.12, ease: "steps(1)" })
          .to(glyph, {
            opacity: 0.42,
            duration: 0.06,
            ease: "steps(1)",
            delay: 0.14,
          })
          .to(glyph, { opacity: 1, duration: 0.14, ease: "steps(1)" });

        timelines.push(tl);
      });
    }, container);

    const syncPlayback = () => {
      const active = inView && !document.hidden;
      timelines.forEach((tl) => {
        if (active) tl.resume();
        else tl.pause();
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.01 },
    );
    io.observe(container);

    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      ctx.revert();
    };
  }, [isReduced, text]);

  const words = text.split(" ");
  let glyphIndex = 0;

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={containerRef} aria-hidden="true">
        {words.map((word, wordIndex) => (
          <Fragment key={`${word}-${wordIndex}`}>
            <span className="inline-block whitespace-nowrap">
              {Array.from(word).map((character) => {
                const index = glyphIndex++;
                return (
                  <span
                    className="inline-block"
                    key={`${character}-${index}`}
                    ref={(element) => {
                      glyphRefs.current[index] = element;
                    }}
                  >
                    {character}
                  </span>
                );
              })}
            </span>
            {wordIndex < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </>
  );
}
