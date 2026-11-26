import type { Metadata } from "next";
import Link from "next/link";
import { getAllBlueprints, type BlueprintStatus } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/data/site";
import { SubpageShell } from "../components/layout/SubpageShell";

export const metadata: Metadata = {
  title: "Blueprints",
  description:
    "Engineering specs, system architectures, and open collaboration calls by Sahil Poonia.",
  alternates: {
    canonical: `${SITE_URL}/blueprints`,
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
    <SubpageShell>
      <div className="mx-auto w-full max-w-5xl">
        <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]">
          <span>02</span>
          <span>Blueprints</span>
        </div>

        <header className="mt-[clamp(2.5rem,6vw,4.5rem)] max-w-3xl">
          <h1 className="m-0 text-[clamp(2.5rem,6vw,5.5rem)] leading-[.92] font-[650] tracking-[-.05em] uppercase">
            Blueprints.
          </h1>
          <p className="mt-5 text-[clamp(.95rem,1.2vw,1.1rem)] leading-[1.6] text-[#aaa]">
            Engineering specifications, system RFCs, documented struggle points,
            and open collaboration calls.
          </p>
        </header>

        <ul className="mt-12 list-none border-t border-white/16 p-0">
          {blueprints.map((bp) => (
            <li key={bp.slug} className="border-b border-white/16">
              <Link
                href={`/blueprints/${bp.slug}`}
                className="group block py-8 no-underline transition-colors hover:bg-white/[.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 text-[.62rem] uppercase tracking-[.16em]">
                  <span className="border border-white/30 bg-white/[.05] px-2.5 py-1 font-mono text-white">
                    {STATUS_BADGE[bp.status]}
                  </span>
                  <div className="flex items-center gap-4 text-[#8a8a8a]">
                    <span>Difficulty: {bp.difficulty}</span>
                    <time dateTime={bp.date}>{bp.date}</time>
                  </div>
                </div>

                <h2 className="mt-4 text-[clamp(1.4rem,2.6vw,2.25rem)] leading-[1.1] font-semibold tracking-[-.03em] text-white transition-transform duration-300 group-hover:translate-x-1">
                  {bp.title}
                </h2>

                <p className="mt-3 max-w-3xl text-[clamp(.92rem,1.1vw,1rem)] leading-[1.6] text-[#aaa]">
                  {bp.summary}
                </p>

                {bp.tech.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {bp.tech.map((item) => (
                      <span
                        key={item}
                        className="border border-white/16 px-2.5 py-1 text-[.6rem] uppercase tracking-[.14em] text-[#aaa]"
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
      </div>
    </SubpageShell>
  );
}
