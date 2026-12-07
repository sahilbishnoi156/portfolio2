import type { Metadata } from "next";
import { getAllArticles } from "@/lib/content";
import { RSS_FEED_ALTERNATES, SITE_NAME, SITE_URL } from "@/data/site";
import { SubpageShell } from "../components/layout/SubpageShell";
import { ArticlesExplorer } from "../components/articles/ArticlesExplorer";

export const metadata: Metadata = {
  title: "Articles",
  description:
    "Technical write-ups on distributed systems, system design, cybersecurity, and math behind interactive UI by Sahil Poonia.",
  alternates: {
    canonical: `${SITE_URL}/articles`,
    types: RSS_FEED_ALTERNATES,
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
    <SubpageShell newsletter>
      <div className="mx-auto w-full">
        <header>
          <h1 className="m-0 text-[clamp(2rem,7.5vw,5.5rem)] leading-[.92] font-[650]  uppercase">
            Engineering notes.
          </h1>
          <p className="mt-3 text-[clamp(.92rem,1.2vw,1.1rem)] leading-[1.6] text-[#aaa] sm:mt-5">
            Deep dives into distributed systems, frontend physics, and
            production trade-offs.
          </p>
        </header>

        <ArticlesExplorer articles={articles} />
      </div>
    </SubpageShell>
  );
}
