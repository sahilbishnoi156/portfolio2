"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { NAV_LINKS } from "@/data/site";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import { MusicControl } from "./MusicExperience";

const pad = "clamp(.4rem,1vw,.75rem)";

const CLIP_CLOSED = "polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)";
const CLIP_OPEN = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";

// Adjust mobile menu GIF size and placement inside the 100vw quarter-circle here:
const MENU_GIF_STYLE = {
  width: "72vw",
  bottom: "12%",
  left: "42%",
  transform: "translateX(-50%)",
} as const;

export default function SiteHeader({
  scrolled,
  inert = false,
}: {
  scrolled: boolean;
  inert?: boolean;
}) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotionPreference();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  const isOpen = !inert && open;
  const headerSolid = isOpen || (!inert && closing);

  const closeMenu = useCallback(() => {
    setOpen((prev) => {
      if (prev && !prefersReduced) setClosing(true);
      return false;
    });
  }, [prefersReduced]);

  const toggleMenu = useCallback(() => {
    setOpen((prev) => {
      if (prev && !prefersReduced) setClosing(true);
      if (!prev) setClosing(false);
      return !prev;
    });
  }, [prefersReduced]);

  // Reset header background if transitionend doesn't fire (e.g. breakpoint resize)
  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => setClosing(false), 520);
    return () => window.clearTimeout(timer);
  }, [closing]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeMenu]);

  return (
    <>
      {/* Skip-to-content link: visually hidden until focused */}
      <Link
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:inline-flex focus:min-h-10 focus:items-center focus:bg-white focus:px-4 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-[.06em] focus:text-black focus:outline-none"
      >
        Skip to main content
      </Link>

      <header
        inert={inert}
        className={`fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] pl-[max(clamp(1.25rem,4vw,4rem),env(safe-area-inset-left))] pr-[max(clamp(1.25rem,4vw,4rem),env(safe-area-inset-right))] transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          headerSolid
            ? "bg-black shadow-[inset_0_-1px_0_rgba(255,255,255,0.15)] backdrop-blur-none"
            : scrolled
              ? "bg-black/80 shadow-[0_.5rem_2rem_rgba(0,0,0,.2)] backdrop-blur-xl supports-[backdrop-filter]:bg-black/35"
              : "bg-transparent shadow-none backdrop-blur-none"
        }`}
      >
        <div className="flex h-[clamp(4rem,8vh,5.5rem)] items-center justify-between gap-3">
          <div
            id="signature-header-anchor"
            className="h-10 w-[clamp(9rem,10vw,11rem)] shrink-0 max-[36rem]:w-[clamp(5.5rem,22vw,6.5rem)] max-[24rem]:w-[4.75rem]"
            aria-hidden="true"
          />

          <nav
            className="flex items-center gap-[clamp(.1rem,1.2vw,1rem)] text-lg font-semibold uppercase"
            aria-label="Primary navigation"
          >
            <MusicControl />

            {/* Desktop links */}
            {NAV_LINKS.map(({ label, href }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  style={{ paddingInline: pad }}
                  className="group relative hidden min-h-11 items-center no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white sm:inline-flex"
                >
                  {label}
                  <span
                    aria-hidden="true"
                    style={{ insetInline: pad }}
                    className={`absolute bottom-2 h-px bg-white transition-transform duration-350 motion-reduce:transition-none ${
                      active
                        ? "origin-left scale-x-100"
                        : "origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}

            {/* Mobile 2-line ghost menu button -> animates into X */}
            <button
              type="button"
              onClick={toggleMenu}
              aria-expanded={isOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              className="relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:hidden"
            >
              <span
                aria-hidden="true"
                className={`absolute h-[1.5px] w-4 rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isOpen ? "translate-y-0 rotate-45" : "-translate-y-[3.5px] rotate-0"
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute h-[1.5px] w-4 rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isOpen ? "translate-y-0 -rotate-45" : "translate-y-[3.5px] rotate-0"
                }`}
              />
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile curved quarter-circle drawer anchored under the header */}
      <div
        id="mobile-nav-drawer"
        inert={!isOpen}
        aria-hidden={!isOpen}
        className={`fixed inset-x-0 bottom-0 top-[calc(clamp(4rem,8vh,5.5rem)+env(safe-area-inset-top))] z-30 overflow-hidden sm:hidden ${
          isOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Click outside the quarter-circle to close */}
        {isOpen && <button
          type="button"
          tabIndex={-1}
          aria-label="Close navigation menu"
          onClick={closeMenu}
          className={"absolute inset-0 h-full w-full cursor-default border-0 bg-black/80 p-0"}
        />}

        {/* Quarter-circle panel: width = 100vw, height = 100vw (true circular arc from bottom-left of header to right screen edge) */}
        <div
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && event.propertyName === "clip-path") {
              setClosing(false);
            }
          }}
          style={{
            clipPath: isOpen ? CLIP_OPEN : CLIP_CLOSED,
            transition: prefersReduced
              ? "none"
              : "clip-path 480ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative h-[100vw] w-screen overflow-hidden rounded-bl-full bg-black will-change-[clip-path]"
        >
          <Image
            src="/header-bg.gif"
            alt=""
            width={1024}
            height={1024}
            unoptimized
            aria-hidden="true"
            draggable={false}
            style={MENU_GIF_STYLE}
            className="pointer-events-none absolute z-0 h-auto select-none object-contain"
          />

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full "
            aria-hidden="true"
          >
            <path
              d="M 0,0 A 100,100 0 0 0 100,100"
              fill="none"
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="0"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <nav
            aria-label="Mobile navigation"
            className="relative z-10 flex flex-col items-end gap-3 pt-7 pr-[max(clamp(1.25rem,4vw,4rem),env(safe-area-inset-right))] text-right"
          >
            {NAV_LINKS.map(({ label, href }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={closeMenu}
                  className={`inline-flex min-h-11 items-center text-2xl font-semibold uppercase tracking-[-.02em] no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                    active ? "text-white underline underline-offset-8" : "text-white/75 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
}
