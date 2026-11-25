'use client';

import { Fragment, useEffect, useRef } from 'react';
import gsap from 'gsap';

interface FlickerTextProps {
  text: string;
  reducedMotion: boolean;
}

export default function FlickerText({ text, reducedMotion }: FlickerTextProps) {
  const glyphRefs = useRef<HTMLSpanElement[]>([]);

  useEffect(() => {
    if (reducedMotion) return;

    const glyphs = glyphRefs.current;
    const timelines = glyphs.map((glyph, index) =>
      gsap
        .timeline({
          delay: (index % 9) * 0.31,
          repeat: -1,
          repeatDelay: 5.6 + (index % 7) * 0.12,
        })
        .to(glyph, { opacity: 0.28, duration: 0.08, ease: 'steps(1)' })
        .to(glyph, { opacity: 1, duration: 0.12, ease: 'steps(1)' })
        .to(glyph, { opacity: 0.42, duration: 0.06, ease: 'steps(1)', delay: 0.14 })
        .to(glyph, { opacity: 1, duration: 0.14, ease: 'steps(1)' })
    );

    return () => {
      timelines.forEach((timeline) => timeline.kill());
      gsap.set(glyphs, { opacity: 1 });
    };
  }, [reducedMotion, text]);

  const words = text.split(' ');
  let glyphIndex = 0;

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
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
                      if (element) glyphRefs.current[index] = element;
                    }}
                  >
                    {character}
                  </span>
                );
              })}
            </span>
            {wordIndex < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </>
  );
}
