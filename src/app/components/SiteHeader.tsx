"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/data/site";
import { MusicControl } from "./MusicExperience";

const pad = "clamp(.4rem,1vw,.75rem)";

export default function SiteHeader({
  scrolled,
  inert = false,
}: {
  scrolled: boolean;
  inert?: boolean;
}) {
  const pathname = usePathname();

  return (
    <>
      {/* Skip-to-content link: visually hidden until focused */}
      <Link
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:inline-flex focus:min-h-10 focus:items-center focus:bg-white focus:px-4 focus:text-[.7rem] focus:uppercase focus:tracking-[.14em] focus:text-black focus:outline-none"
      >
        Skip to main content
      </Link>
      <header
        inert={inert}
        className={`fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] pl-[max(clamp(1.25rem,4vw,4rem),env(safe-area-inset-left))] pr-[max(clamp(1.25rem,4vw,4rem),env(safe-area-inset-right))] transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${
          scrolled
            ? "bg-black/80 shadow-[0_.5rem_2rem_rgba(0,0,0,.2)] backdrop-blur-xl supports-[backdrop-filter]:bg-black/35"
            : "border-transparent bg-transparent shadow-none backdrop-blur-none"
        }`}
      >
        <div className="flex h-[clamp(4rem,8vh,5.5rem)] items-center justify-between gap-3">
          <div
            id="signature-header-anchor"
            className="h-10 w-[clamp(9rem,10vw,11rem)] shrink-0 max-[36rem]:w-[clamp(5.5rem,22vw,6.5rem)] max-[24rem]:w-[4.75rem]"
            aria-hidden="true"
          />

          <nav
            className="flex items-center gap-[clamp(.1rem,1.2vw,1rem)] text-[clamp(.72rem,.85vw,.8rem)] uppercase tracking-[.14em] max-[24rem]:text-[.68rem] max-[24rem]:tracking-[.08em]"
            aria-label="Primary navigation"
          >
            <MusicControl />
            {NAV_LINKS.map(({ label, href }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  style={{ paddingInline: pad }}
                  className="group relative inline-flex min-h-11 items-center no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                >
                  {label}
                  <span
                    aria-hidden="true"
                    style={{ insetInline: pad }}
                    className={`absolute bottom-2 h-px bg-white transition-transform duration-[350ms] motion-reduce:transition-none ${
                      active
                        ? "origin-left scale-x-100"
                        : "origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
    </>
  );
}