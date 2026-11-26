import type { Metadata } from "next";
import Link from "next/link";
import { getAllArticles } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/data/site";
import { SubpageShell } from "../components/layout/SubpageShell";
import { ArticlesExplorer } from "../components/articles/ArticlesExplorer";
import { NewsletterSignup } from "../components/newsletter/NewsletterSignup";

export const metadata: Metadata = {
  title: "Articles",
  description:
    "Technical write-ups on distributed systems, system design, cybersecurity, and math behind interactive UI by Sahil Poonia.",
  alternates: {
    canonical: `${SITE_URL}/articles`,
  },
  openGraph: {
    title: `Articles | ${SITE_NAME}`,
    description:
      "Technical write-ups on system design, cybersecurity, and math behind interactive UI.",
    url: `${SITE_URL}/articles`,
    type: "website",
  },
};

export default function ArticlesPage() {
  const articles = getAllArticles();

  return (
    <SubpageShell>
      <div className="mx-auto w-full max-w-5xl">
        <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr_auto] items-center border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]">
          <span>01</span>
          <span>Articles</span>
          <Link
            href="/feed.xml"
            className="text-[#aaa] no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            RSS 2.0 ↗
          </Link>
        </div>

        <header className="mt-[clamp(2.5rem,6vw,4.5rem)] max-w-3xl">
          <h1 className="m-0 text-[clamp(2.5rem,6vw,5.5rem)] leading-[.92] font-[650] tracking-[-.05em] uppercase">
            Engineering notes.
          </h1>
          <p className="mt-5 text-[clamp(.95rem,1.2vw,1.1rem)] leading-[1.6] text-[#aaa]">
            Deep dives into distributed systems, frontend physics, and
            production trade-offs.
          </p>
        </header>

        <ArticlesExplorer articles={articles} />

        <NewsletterSignup />
      </div>
    </SubpageShell>
  );
}
