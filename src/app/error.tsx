"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function SegmentError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  const recover = retry ?? reset;

  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-black px-6 text-white">
      <div className="max-w-md text-center">
        <p className="text-[.65rem] uppercase tracking-[.22em] text-[#8a8a8a]">
          Unexpected Error
        </p>
        <h1 className="mt-6 text-[clamp(3rem,8vw,6rem)] font-[650] leading-none tracking-[-.075em] uppercase">
          Error
        </h1>
        <p className="mt-4 text-[clamp(.9rem,1.1vw,1rem)] leading-[1.6] text-[#aaa]">
          Something went wrong while rendering this view.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {recover && (
            <button
              type="button"
              onClick={() => recover()}
              className="inline-flex min-h-11 cursor-pointer items-center border border-white/30 bg-transparent px-5 text-[.62rem] uppercase tracking-[.15em] text-white transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
            >
              Try again
            </button>
          )}
          <Link
            href="/"
            className="inline-flex min-h-11 items-center px-5 text-[.62rem] uppercase tracking-[.15em] text-[#aaa] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
