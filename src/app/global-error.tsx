"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FONT_INLINE_VARS, FONT_VARIABLE_CLASSES } from "./fonts";

/**
 * Root-level error boundary replacing the root layout if it fails.
 */
export default function GlobalError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  const recover = retry ?? reset;

  return (
    <html
      lang="en"
      style={FONT_INLINE_VARS}
      className={`h-full bg-black antialiased ${FONT_VARIABLE_CLASSES}`}
    >
      <body className="flex min-h-full flex-col items-center justify-center bg-black px-6 font-sans text-white">
        <div className="max-w-md text-center">
          <p className="text-[.75rem] uppercase tracking-[.2em] text-[#8a8a8a]">
            Something went wrong
          </p>
          <h1 className="mt-6 text-[clamp(3rem,8vw,6rem)] font-[650] leading-none tracking-[-.075em] uppercase">
            Error
          </h1>
          <p className="mt-4 text-[clamp(.9rem,1.1vw,1rem)] leading-[1.6] text-[#aaa]">
            An unexpected error occurred while loading the page.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {recover && (
              <button
                type="button"
                onClick={() => recover()}
                className="inline-flex min-h-11 cursor-pointer items-center border border-white/30 bg-transparent px-5 text-[.75rem] uppercase tracking-[.14em] text-white transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
              >
                Try again
              </button>
            )}
            <Link
              href="/"
              className="inline-flex min-h-11 items-center px-5 text-[.75rem] uppercase tracking-[.14em] text-[#aaa] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
            >
              Go home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
