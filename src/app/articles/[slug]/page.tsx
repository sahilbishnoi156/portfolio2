import type { Metadata } from "next";
import Link from "next/link";
import { TECH_TOOLS } from "@/data/tech";
import { SubpageShell } from "../../components/layout/SubpageShell";

export const metadata: Metadata = {
  title: "Article In Progress",
  description: "Engineering note by Sahil Poonia.",
  robots: { index: false, follow: true },
};

export function generateStaticParams() {
  return TECH_TOOLS.filter((t) => t.href?.startsWith("/articles/")).map(
    (t) => ({
      slug: t.href!.replace("/articles/", ""),
    }),
  );
}

export default async function ArticleSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const matchedTool = TECH_TOOLS.find(
    (tool) => tool.href === `/articles/${slug}`,
  );
  const heading = matchedTool ? matchedTool.name : slug.replace(/-/g, " ");

  return (
    <SubpageShell>
      <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]">
        <span>Note</span>
        <span>Articles</span>
      </div>

      <section className="mt-[clamp(3rem,8vw,6rem)] max-w-3xl">
        <h1 className="m-0 text-[clamp(2.4rem,5.5vw,5rem)] leading-[.94] font-[650] tracking-[-.05em] uppercase">
          {heading}
        </h1>
        <p className="mt-6 text-[clamp(.95rem,1.2vw,1.1rem)] leading-[1.6] text-[#aaa]">
          {matchedTool
            ? `${matchedTool.note} A detailed write-up on how it is used in production is currently being drafted.`
            : "This engineering article is currently being drafted."}
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/articles"
            className="inline-flex min-h-11 items-center border border-white/30 px-5 text-[.62rem] uppercase tracking-[.15em] text-white no-underline transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            All articles
          </Link>
          <Link
            href="/#stack"
            className="inline-flex min-h-11 items-center px-5 text-[.62rem] uppercase tracking-[.15em] text-[#aaa] no-underline transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            Back to tools
          </Link>
        </div>
      </section>
    </SubpageShell>
  );
}
