import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for does not exist.",
  robots: { index: false },
};

/**
 * Custom 404 page.
 * Preserves the visual identity and provides a path back home.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-black px-6 text-white">
      <div className="max-w-md text-center">
        <p className="text-[.65rem] uppercase tracking-[.22em] text-[#777]">404</p>
        <h1 className="mt-6 text-[clamp(4rem,10vw,8rem)] font-[650] leading-none tracking-[-.075em] uppercase">
          Not Found
        </h1>
        <p className="mt-4 text-[clamp(.9rem,1.1vw,1rem)] leading-[1.6] text-[#aaa]">
          This page doesn&apos;t exist. Perhaps you followed a broken link?
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-11 items-center border border-white/30 px-5 text-[.62rem] uppercase tracking-[.15em] text-white transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
