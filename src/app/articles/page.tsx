import type { Metadata } from "next";
import Link from "next/link";
import { SubpageShell } from "../components/layout/SubpageShell";

export const metadata: Metadata = {
  title: "Articles",
  description:
    "Engineering notes and technical articles by Sahil Poonia.",
  robots: { index: false, follow: true },
};

export default function ArticlesPage() {
  return (
    <SubpageShell>
      <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]">
        <span>02</span>
        <span>Articles</span>
      </div>

      <section className="mt-[clamp(3rem,8vw,6rem)] max-w-3xl">
        <h1 className="m-0 text-[clamp(2.5rem,6vw,5.5rem)] leading-[.92] font-[650] tracking-[-.05em] uppercase">
          Engineering notes.
        </h1>
        <p className="mt-6 text-[clamp(.95rem,1.2vw,1.1rem)] leading-[1.6] text-[#aaa]">
          Technical articles covering TypeScript, React, Next.js, and backend
          systems are currently being written and will be published here soon.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/#stack"
            className="inline-flex min-h-11 items-center border border-white/30 px-5 text-[.62rem] uppercase tracking-[.15em] text-white no-underline transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            Explore tools I use
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center px-5 text-[.62rem] uppercase tracking-[.15em] text-[#aaa] no-underline transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            Back to home
          </Link>
        </div>
      </section>
    </SubpageShell>
  );
}
