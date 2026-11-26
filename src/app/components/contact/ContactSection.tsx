"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL, RESUME_URL, SOCIAL_LINKS } from "@/data/site";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import { useScrollToTop } from "../home/HomeContext";
import { ErrorBoundary } from "../ui/ErrorBoundary";

// Lazy-load the bottom-of-page particle canvas only when Contact approaches viewport
const RisingLines = dynamic(
  () => import("@/components/originkit/ui/rising-lines"),
  { ssr: false },
);

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem]";

export default function ContactSection({
  onBackToTop,
  reduced,
}: {
  onBackToTop?: () => void;
  reduced?: boolean;
}) {
  const prefersReduced = useReducedMotionPreference();
  const isReduced = reduced ?? prefersReduced;
  const contextScrollToTop = useScrollToTop();
  const handleBackToTop = onBackToTop ?? contextScrollToTop;

  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [time, setTime] = useState("");
  const [copied, setCopied] = useState(false);

  // Only run the canvas while the section is on or near screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px", threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-label="Contact"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-black px-[clamp(1.25rem,4vw,4rem)] pt-[clamp(6rem,13vw,11rem)] pb-[clamp(1.5rem,4vh,2.5rem)] max-[36rem]:pt-[5.5rem]"
    >
      {/* Background: few, slow, white rising lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 [mask-image:linear-gradient(to_top,#000_0%,#000_40%,transparent_95%)]"
      >
        {inView && !isReduced && (
          <ErrorBoundary>
            <RisingLines
              particles={30}
              color="#ffffff"
              riseSpeed={20}
              opacity={50}
              scale={7}
              showHorizon
              horizonColor="#ffffff"
              horizonOpacity={18}
            />
          </ErrorBoundary>
        )}
      </div>

      <div className="relative z-[2] flex flex-1 flex-col">
        <div
          className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr_auto] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]"
          data-reveal
        >
          <span>05</span>
          <span>Contact</span>
          <span className="flex items-center gap-2 text-[#999] max-[36rem]:hidden">
            <i
              aria-hidden="true"
              className="block size-1.5 animate-pulse rounded-full bg-white motion-reduce:animate-none"
            />
            Open to roles{time ? ` · ${time} IST` : ""}
          </span>
        </div>

        <div className="my-auto grid gap-[clamp(1.25rem,3vw,2.25rem)] py-16">
          <div data-reveal>
            <h2 className="m-0 text-[clamp(2.4rem,6vw,6rem)] leading-[.9] font-bold uppercase max-[36rem]:text-[clamp(2.2rem,11vw,3.4rem)]">
              Let&apos;s work together.
            </h2>
            <p className="m-0 mt-4 text-[clamp(.9rem,1.1vw,1.1rem)] text-[#aaa]">
              Open to software engineering roles.
            </p>
          </div>

          <div className="grid justify-items-start gap-4" data-reveal>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              aria-label={`Email Sahil at ${CONTACT_EMAIL}`}
              className={`group/mail inline-flex items-start gap-3 text-[clamp(1rem,2.5vw,4.5rem)] leading-none font-semibold tracking-[-.06em] no-underline max-[36rem]:text-[clamp(1.05rem,6.4vw,2rem)] ${focusRing}`}
            >
              <span className="relative border-b border-white/20 pb-[.12em]">
                {CONTACT_EMAIL}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-px left-0 h-px w-full origin-right scale-x-0 bg-white transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover/mail:origin-left group-hover/mail:scale-x-100 group-focus-visible/mail:origin-left group-focus-visible/mail:scale-x-100 motion-reduce:transition-none"
                />
              </span>
              <span
                aria-hidden="true"
                className="text-[.4em] transition-transform duration-300 group-hover/mail:translate-x-1 group-hover/mail:-translate-y-1 motion-reduce:transition-none"
              >
                ↗
              </span>
            </a>

            <button
              type="button"
              onClick={copyEmail}
              className={`inline-flex min-h-7 cursor-pointer items-center border-0 bg-transparent px-0 py-1.5 -my-1.5 text-[.6rem] uppercase tracking-[.16em] text-[#999] transition-colors hover:text-white ${focusRing}`}
            >
              <span aria-live="polite">{copied ? "Copied ✓" : "Copy email"}</span>
            </button>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/16 pt-[1.1rem] text-[.58rem] uppercase tracking-[.12em] text-[#999] max-[36rem]:text-[.5rem]">
          <div className="flex flex-wrap items-center gap-[clamp(.8rem,2.5vw,2rem)]">
            <a
              className={`inline-flex min-h-6 items-center py-1.5 -my-1.5 no-underline transition-colors hover:text-white ${focusRing}`}
              href={RESUME_URL}
              aria-label="Download resume"
            >
              Resume
            </a>
            {SOCIAL_LINKS.map((l) => (
              <a
                key={l.label}
                className={`inline-flex min-h-6 items-center py-1.5 -my-1.5 no-underline transition-colors hover:text-white ${focusRing}`}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {l.label}
              </a>
            ))}
            <Link
              className={`inline-flex min-h-6 items-center py-1.5 -my-1.5 no-underline transition-colors hover:text-white ${focusRing}`}
              href="/privacy"
            >
              Privacy
            </Link>
          </div>
          <button
            type="button"
            onClick={handleBackToTop}
            className={`inline-flex min-h-6 cursor-pointer items-center border-0 bg-transparent px-0 py-1.5 -my-1.5 text-inherit uppercase tracking-[.12em] transition-colors hover:text-white ${focusRing}`}
          >
            Back to top ↑
          </button>
        </footer>
      </div>
    </section>
  );
}
