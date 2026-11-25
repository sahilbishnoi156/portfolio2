'use client';

import Magnetic from './Magnetic';

type SocialPlatform = 'github' | 'linkedin' | 'x' | 'leetcode';

const socialLinks: { platform: SocialPlatform; label: string; href: string }[] = [
  {
    platform: 'github',
    label: 'GitHub',
    href: 'https://github.com/YOUR_GITHUB_USERNAME',
  },
  {
    platform: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/YOUR_LINKEDIN_USERNAME',
  },
  {
    platform: 'x',
    label: 'Twitter / X',
    href: 'https://x.com/YOUR_X_USERNAME',
  },
  {
    platform: 'leetcode',
    label: 'LeetCode',
    href: 'https://leetcode.com/u/YOUR_LEETCODE_USERNAME/',
  },
];

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === 'github') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-6">
        <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.03-.72.08-.71.08-.71 1.14.08 1.74 1.17 1.74 1.17 1.01 1.73 2.65 1.23 3.3.94.1-.73.4-1.23.72-1.51-2.51-.29-5.15-1.29-5.15-5.6 0-1.24.44-2.26 1.17-3.06-.12-.29-.51-1.46.11-3.03 0 0 .95-.31 3.1 1.17a10.7 10.7 0 0 1 5.64 0c2.15-1.48 3.09-1.17 3.09-1.17.62 1.57.23 2.74.12 3.03.73.8 1.17 1.82 1.17 3.06 0 4.32-2.65 5.3-5.17 5.58.41.36.77 1.04.77 2.1v3.11c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" />
      </svg>
    );
  }

  if (platform === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-6">
        <path d="M5.2 8.8h3.1v10H5.2v-10Zm1.55-4.6a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM10.4 8.8h3v1.37h.04c.42-.8 1.45-1.65 2.99-1.65 3.2 0 3.8 2.1 3.8 4.83v5.45h-3.12v-4.84c0-1.15-.02-2.62-1.6-2.62-1.61 0-1.86 1.25-1.86 2.54v4.92H10.4v-10Z" />
      </svg>
    );
  }

  if (platform === 'x') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
        <path d="M18.9 2h3.1l-6.78 7.75L23.2 22h-6.25l-4.9-7.4L5.57 22H2.44l7.25-8.29L1.8 2h6.4l4.43 6.76L18.9 2Zm-1.1 18h1.73L7.28 3.89H5.42L17.8 20Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
      <path
        d="m8 7-5 5 5 5M16 7l5 5-5 5m-2-13-4 16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function SocialLinks() {
  return (
    <nav
      className="mt-[clamp(1.5rem,4vh,2.5rem)] flex flex-wrap items-center gap-[clamp(.65rem,1.4vw,1.1rem)]"
      aria-label="Social profiles"
    >
      {socialLinks.map(({ platform, label, href }) => (
        <Magnetic key={platform} strength={0.22} className="[perspective:700px]">
          <a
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
          </a>
        </Magnetic>
      ))}
    </nav>
  );
}
