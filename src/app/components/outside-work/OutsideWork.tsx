"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { OUTSIDE_ACTIVITIES } from "@/data/outside-work";
import { useMediaQuery, useReducedMotionPreference } from "@/hooks/useMediaQuery";
import type { OutsideActivity } from "@/types/portfolio";
import { ArrowUpRightIcon } from "../icons/InterfaceIcons";

const EASE = [0.22, 1, 0.36, 1] as const;

function Photo({
  activity,
  className = "",
  eager = false,
}: {
  activity: OutsideActivity;
  className?: string;
  eager?: boolean;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  return (
    <div
      className={`relative overflow-hidden border border-white/16 bg-[#0b0b0b] ${className}`}
    >
      {activity.image ? (
        <>
          {status === "loading" && (
            <div
              aria-hidden="true"
              className="absolute inset-0 grid place-content-center bg-[#0d0d0d]"
            >
              <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-white/[.08] via-white/[.03] to-transparent motion-reduce:animate-none" />
              <span className="relative text-[.72rem] uppercase tracking-[.14em] text-[#8a8a8a]">
                Loading image…
              </span>
            </div>
          )}

          {status === "error" && (
            <div className="absolute inset-0 grid place-content-center gap-1.5 bg-[#0b0b0b] text-center">
              <span className="text-[.72rem] uppercase tracking-[.14em] text-[#8a8a8a]">
                Image unavailable
              </span>
            </div>
          )}

          <Image
            src={activity.image}
            alt={activity.alt}
            loading={eager ? "eager" : undefined}
            fill
            sizes="(max-width: 50rem) 90vw, 20rem"
            onLoad={() => setStatus("loaded")}
            onError={() => setStatus("error")}
            className={`object-cover grayscale contrast-110 transition-opacity duration-300 motion-reduce:transition-none ${
              status === "loaded" ? "opacity-100" : "opacity-0"
            }`}
          />
        </>
      ) : (
        <div className="absolute inset-0 grid place-content-center gap-2 bg-[linear-gradient(135deg,#232323,#080808)] text-center">
          <span className="font-display text-[clamp(1.2rem,2.4vw,2rem)] font-semibold uppercase tracking-[-.04em] text-white/75">
            {activity.title}
          </span>
          <span className="text-[.72rem] uppercase tracking-[.14em] text-white/60">
            Photo coming soon
          </span>
        </div>
      )}
    </div>
  );
}

export default function OutsideWork({ reduced }: { reduced?: boolean }) {
  const prefersReduced = useReducedMotionPreference();
  const isReduced = reduced ?? prefersReduced;
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");

  const [hovered, setHovered] = useState<number | null>(null);
  const [kbIndex, setKbIndex] = useState<number | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const listRef = useRef<HTMLUListElement>(null);
  const previewCardRef = useRef<HTMLDivElement>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  // Cursor position relative to the list, smoothed with springs, tilt from velocity.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 380, damping: 32, mass: 0.4 });
  const tilt = useSpring(
    useTransform(useVelocity(x), [-1800, 1800], [-9, 9], { clamp: true }),
    { stiffness: 200, damping: 18 },
  );

  const place = (e: React.PointerEvent, jump: boolean) => {
    if (e.pointerType !== "mouse" || !listRef.current) return;
    // Measure fresh on each pointer move so scrolling never leaves a stale rect.
    const r = listRef.current.getBoundingClientRect();
    const cardW = previewCardRef.current?.offsetWidth ?? 260;
    const minX = cardW / 2;
    const maxX = Math.max(minX, r.width - cardW / 2);

    const rawX = e.clientX - r.left;
    const px = Math.min(maxX, Math.max(minX, rawX));
    const py = e.clientY - r.top;

    if (jump) {
      // Jump motion values before springs so initial pointer entry does not spike velocity tilt.
      x.jump(px);
      y.jump(py);
      sx.jump(px);
      sy.jump(py);
    } else {
      x.set(px);
      y.set(py);
    }
  };

  // Never show an expanded inline card simultaneously alongside the floating mouse preview.
  const inlineIndex = hovered !== null ? null : (openIndex ?? kbIndex);
  const focusIndex = hovered ?? inlineIndex;

  return (
    <section
      id="outside-work"
      aria-labelledby="outside-work-heading"
      className="min-h-auto overflow-x-clip bg-black px-[clamp(1.25rem,4vw,4rem)] py-[clamp(6rem,13vw,11rem)] max-[36rem]:py-[5.5rem]"
    >
      <div
        className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 font-semibold uppercase tracking-[.06em]"
        data-reveal
      >
        <span>04</span>
        <span>Outside work</span>
      </div>

      <h2 id="outside-work-heading" className="sr-only">
        Outside work
      </h2>

      <ul
        ref={listRef}
        className="relative m-0 list-none p-0 pt-[clamp(2.5rem,6vw,5rem)]"
        onPointerEnter={(e) => {
          lastPointerTypeRef.current = e.pointerType;
          place(e, true);
        }}
        onPointerMove={(e) => {
          lastPointerTypeRef.current = e.pointerType;
          place(e, false);
        }}
        onPointerLeave={() => {
          setHovered(null);
        }}
      >
        {OUTSIDE_ACTIVITIES.map((a, i) => {
          const isActive = focusIndex === i;
          const dimmed = focusIndex !== null && !isActive;

          return (
            <li key={a.title} data-reveal>
              <button
                type="button"
                aria-expanded={inlineIndex === i}
                onPointerDown={(e) => {
                  lastPointerTypeRef.current = e.pointerType;
                }}
                onPointerEnter={(e) => {
                  lastPointerTypeRef.current = e.pointerType;
                  if (e.pointerType !== "mouse") return;
                  setHovered(i);
                  setOpenIndex(null);
                  setKbIndex(null);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== "mouse") return;
                  setHovered((prev) => (prev === i ? null : prev));
                }}
                onFocus={(e) => {
                  if (!e.currentTarget.matches(":focus-visible")) return;
                  setHovered(null);
                  setKbIndex(i);
                }}
                onBlur={() => setKbIndex(null)}
                onClick={(e) => {
                  const isKeyboard = e.nativeEvent.detail === 0;
                  const isTouchOrCoarse =
                    !canHover || lastPointerTypeRef.current !== "mouse";

                  if (isKeyboard) {
                    setHovered(null);
                    setKbIndex((prev) => (prev === i ? null : i));
                    return;
                  }

                  if (isTouchOrCoarse) {
                    setHovered(null);
                    setOpenIndex((prev) => (prev === i ? null : i));
                  }
                }}
                className={`flex w-full cursor-pointer items-baseline gap-[clamp(.75rem,2vw,2rem)] border-0 border-b border-white/16 bg-transparent py-[clamp(.7rem,1.5vw,1.2rem)] text-left uppercase leading-none transition-[padding,color] duration-300 motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                  isActive
                    ? "pl-[2.5vw] text-white"
                    : dimmed
                      ? "text-[#737373]"
                      : "text-white"
                }`}
              >
                <span className="w-[clamp(1.6rem,3vw,2.6rem)] shrink-0 text-[.75rem] tracking-[.14em] opacity-70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-[clamp(2.6rem,7.5vw,7rem)] tracking-[-.07em] max-[36rem]:text-[clamp(1.8rem,10vw,3rem)]">
                  {a.title}
                </span>
                {a.note && (
                  <span className="hidden text-[.75rem] tracking-[.14em] opacity-70 min-[50rem]:inline">
                    {a.note}
                  </span>
                )}
                <sup aria-hidden="true" className="ml-auto inline-flex items-center tracking-normal">
                  <ArrowUpRightIcon />
                </sup>
              </button>

              <AnimatePresence initial={false}>
                {inlineIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: isReduced ? 0 : 0.4, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="py-5">
                      <Photo
                        activity={a}
                        className="aspect-[16/10] w-full max-w-md"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}

        {/* Cursor-following photo (hover-capable devices only) */}
        {canHover && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-20"
            style={{
              x: isReduced ? x : sx,
              y: isReduced ? y : sy,
              rotate: isReduced ? 0 : tilt,
              originX: 0,
              originY: 0,
            }}
          >
            <div className="-translate-x-1/2 -translate-y-1/2">
              <motion.div
                ref={previewCardRef}
                className="relative aspect-[4/5] w-[clamp(11rem,20vw,19rem)]"
                initial={false}
                animate={{
                  opacity: hovered !== null ? 1 : 0,
                  scale: hovered !== null ? 1 : 0.9,
                }}
                transition={{
                  duration: isReduced ? 0 : 0.15,
                  ease: "easeOut",
                }}
              >
                {OUTSIDE_ACTIVITIES.map((a, i) => (
                  <div
                    key={a.title}
                    className="absolute inset-0 transition-opacity duration-200 ease-out motion-reduce:transition-none"
                    style={{ opacity: hovered === i ? 1 : 0 }}
                  >
                    <Photo activity={a} eager className="h-full w-full" />
                  </div>
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}
      </ul>
    </section>
  );
}
