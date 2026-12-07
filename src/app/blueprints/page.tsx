import type { Metadata } from "next";
import Link from "next/link";
import { getAllBlueprints, type BlueprintStatus } from "@/lib/content";
import { formatDisplayDate } from "@/lib/date";
import { RSS_FEED_ALTERNATES, SITE_NAME, SITE_URL } from "@/data/site";
import { SubpageShell } from "../components/layout/SubpageShell";

export const metadata: Metadata = {
  title: "Blueprints",
  description:
    "Engineering specs, system architectures, and open collaboration calls by Sahil Poonia.",
  alternates: {
    canonical: `${SITE_URL}/blueprints`,
    types: RSS_FEED_ALTERNATES,
  },
  openGraph: {
    title: `Blueprints | ${SITE_NAME}`,
    description:
      "Engineering specs, system architectures, and open collaboration calls.",
    url: `${SITE_URL}/blueprints`,
    type: "website",
  },
};

const STATUS_BADGE: Record<BlueprintStatus, string> = {
  "seeking-collaborator": "[SEEKING COLLABORATORS]",
  "stuck-point": "[STUCK POINT / HELP NEEDED]",
  "in-progress": "[IN PROGRESS]",
  "spec-complete": "[SPEC COMPLETE]",
  "prototype-ready": "[PROTOTYPE READY]",
};

export default function BlueprintsPage() {
  const blueprints = getAllBlueprints();

  return (
    <SubpageShell newsletter>
      <div className="mx-auto w-full max-w-7xl">

        <header className="border-b border-white/16 pb-6 sm:pb-8 w-full">
          <h1 className="m-0 text-[clamp(2rem,7.5vw,5.5rem)] leading-[.92] font-[650] tracking-tighter uppercase">
            Blueprints.
          </h1>
          <p className="mt-3 text-[clamp(.92rem,1.2vw,1.1rem)] leading-[1.6] text-[#aaa] sm:mt-5">
            Engineering specifications, system RFCs, documented struggle points,
            and open collaboration calls.
          </p>
        </header>

        {blueprints.length === 0 ? (
          <div className="mt-8 border border-white/16 bg-[#080808] p-6 sm:mt-12 sm:p-8">
            <p className="m-0 text-[.72rem] uppercase tracking-[.14em] text-[#8a8a8a]">
              [EMPTY ARCHIVE]
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-[1.65] text-[#d4d4d4]">
              No blueprints published yet. System RFCs and architecture notes
              will show up here as they are written — subscribe below or check{" "}
              <Link
                href="/articles"
                className="border-b border-white/40 text-white no-underline hover:border-white"
              >
                Articles
              </Link>{" "}
              in the meantime.
            </p>
          </div>
        ) : (
          <ul className="mt-8 list-none border-t border-white/16 p-0 sm:mt-12">
            {blueprints.map((bp) => (
              <li key={bp.slug} className="border-b border-white/16">
                <Link
                  href={`/blueprints/${bp.slug}`}
                  className="group block py-5 no-underline transition-colors hover:bg-white/[.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white sm:py-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[.72rem] uppercase tracking-[.12em] sm:gap-3 sm:text-[.75rem] sm:tracking-[.14em]">
                    <span className="border border-white/30 bg-white/[.05] px-2 py-0.5 text-white sm:px-2.5 sm:py-1">
                      {STATUS_BADGE[bp.status]}
                    </span>
                    <div className="flex items-center gap-3 text-[#8a8a8a] sm:gap-4">
                      <span>Difficulty: {bp.difficulty}</span>
                      <time dateTime={bp.date}>{formatDisplayDate(bp.date)}</time>
                    </div>
                  </div>

                  <h2 className="mt-3 text-[clamp(1.25rem,4.5vw,2.25rem)] leading-[1.12] font-semibold tracking-[-.03em] text-white transition-transform duration-300 group-hover:translate-x-1 sm:mt-4">
                    {bp.title}
                  </h2>

                  <p className="mt-2 max-w-3xl text-[clamp(.9rem,1.1vw,1rem)] leading-[1.6] text-[#aaa] sm:mt-3">
                    {bp.summary}
                  </p>

                  {bp.tech.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                      {bp.tech.map((item) => (
                        <span
                          key={item}
                          className="border border-white/16 px-2 py-0.5 text-[.7rem] uppercase tracking-[.1em] text-[#aaa] sm:px-2.5 sm:py-1 sm:text-[.72rem]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SubpageShell>
  );
}
