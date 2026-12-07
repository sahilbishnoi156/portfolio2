"use client";

import Magnetic from "./Magnetic";
import { HERO_SOCIAL_LINKS } from "@/data/site";
import Link from "next/link";
import { SocialIcon } from "./SocialIcon";

export default function SocialLinks() {
  return (
    <nav
      className="flex flex-wrap items-center gap-[clamp(.65rem,1.4vw,1.1rem)]"
      aria-label="Social profiles"
    >
      {HERO_SOCIAL_LINKS.map(({ platform, label, href }) => (
        <Magnetic key={platform} strength={0.22} className="[perspective:700px]">
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            className="group relative grid size-[clamp(2.75rem,4.4vw,3.5rem)] place-items-center rounded-[.85rem] text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem] [perspective:700px]"
          >
            <span className="grid size-full place-items-center rounded-[.85rem] border border-white/15 bg-white/[.035] text-white shadow-[0_.35rem_0_rgba(255,255,255,.06),0_.75rem_1.25rem_rgba(0,0,0,.4)] transition-[transform,border-color,background-color,box-shadow] duration-300 group-hover:border-white/50 group-hover:bg-white/[.09] group-hover:shadow-[0_.45rem_0_rgba(255,255,255,.08),0_1rem_1.5rem_rgba(0,0,0,.55)] motion-reduce:transition-none [transform-style:preserve-3d] group-hover:[transform:rotateX(10deg)_rotateY(-12deg)_translateY(-4px)]">
              <span className="transition-transform duration-300 group-hover:[transform:translateZ(8px)] motion-reduce:transition-none">
                <SocialIcon platform={platform} />
              </span>
            </span>
          </Link>
        </Magnetic>
      ))}
    </nav>
  );
}
