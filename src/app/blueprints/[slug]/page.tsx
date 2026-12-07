import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  getBlueprintBySlug,
  type BlueprintStatus,
} from "@/lib/content";
import { formatDisplayDate } from "@/lib/date";
import {
  CONTACT_EMAIL,
  RSS_FEED_ALTERNATES,
  SITE_NAME,
  SITE_URL,
} from "@/data/site";
import { SubpageShell } from "../../components/layout/SubpageShell";
import { MdxContent } from "../../components/content/MdxContent";
import { ArrowLeftIcon, ArrowUpRightIcon } from "../../components/icons/InterfaceIcons";

const STATUS_BADGE: Record<BlueprintStatus, string> = {
  "seeking-collaborator": "[SEEKING COLLABORATORS]",
  "stuck-point": "[STUCK POINT / HELP NEEDED]",
  "in-progress": "[IN PROGRESS]",
  "spec-complete": "[SPEC COMPLETE]",
  "prototype-ready": "[PROTOTYPE READY]",
};

// Note: With Next.js Cache Components enabled, generateStaticParams cannot return [].
// Remove `instant = false` and re-export generateStaticParams once .mdx files exist under content/blueprints/.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bp = getBlueprintBySlug(slug);
  if (!bp) {
    return { title: "Blueprint Not Found" };
  }

  const url = `${SITE_URL}/blueprints/${bp.slug}`;

  return {
    title: `${bp.title} — Blueprint`,
    description: bp.summary,
    alternates: { canonical: url, types: RSS_FEED_ALTERNATES },
    openGraph: {
      title: `${bp.title} | Blueprints`,
      description: bp.summary,
      url,
      siteName: SITE_NAME,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${bp.title} | Blueprints`,
      description: bp.summary,
      creator: "@sahilbishnoi__",
    },
  };
}

export default function BlueprintPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <SubpageShell newsletter>
      <Suspense fallback={<BlueprintFallback />}>
        <BlueprintContent params={params} />
      </Suspense>
    </SubpageShell>
  );
}

function BlueprintFallback() {
  return (
    <p
      role="status"
      className="w-full border-t border-white/16 pt-8 text-sm text-[#888]"
    >
      Loading blueprint…
    </p>
  );
}

async function BlueprintContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bp = getBlueprintBySlug(slug);
  if (!bp) {
    notFound();
  }

  const mailSubject = encodeURIComponent(
    `Blueprint Collaboration: ${bp.title}`,
  );
  const mailBody = encodeURIComponent(
    `Hi Sahil,\n\nI read the "${bp.title}" blueprint and would love to collaborate or discuss the open questions.\n\n`,
  );
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;

  return (
    <article className="mx-auto w-full max-w-7xl min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/16 pb-4 text-[.72rem] uppercase tracking-[.14em] sm:gap-4 sm:pb-6 sm:text-[.75rem] sm:tracking-[.16em]">
          <Link
            href="/blueprints"
            className="inline-flex items-center gap-1 text-[#aaa] no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <ArrowLeftIcon />
            All blueprints
          </Link>
          <div className="flex items-center gap-3 text-[#8a8a8a] sm:gap-4">
            <span>Difficulty: {bp.difficulty}</span>
            <time dateTime={bp.date}>{formatDisplayDate(bp.date)}</time>
          </div>
        </div>

        <header className="mt-6 sm:mt-10">
          <div className="flex flex-wrap items-center gap-2 text-[.72rem] uppercase tracking-[.12em] sm:gap-3 sm:text-[.75rem] sm:tracking-[.14em]">
            <span className="border border-white/30 bg-white/[.05] px-2 py-0.5 text-white sm:px-2.5 sm:py-1">
              {STATUS_BADGE[bp.status]}
            </span>
            {bp.tech.map((item) => (
              <span
                key={item}
                className="border border-white/16 px-2 py-0.5 text-[#aaa] sm:px-2.5 sm:py-1"
              >
                {item}
              </span>
            ))}
          </div>

          <h1 className="mt-4 break-words text-[clamp(1.75rem,5.5vw,3.6rem)] leading-[1.04] font-[650] tracking-[-.04em] text-white sm:mt-6">
            {bp.title}
          </h1>

          <p className="mt-3 text-[clamp(.95rem,1.3vw,1.2rem)] leading-[1.55] text-[#aaa] sm:mt-5">
            {bp.summary}
          </p>
        </header>

        <div className="mt-6 border-t border-white/16 pt-5 sm:mt-10 sm:pt-8">
          <MdxContent source={bp.content} />
        </div>

        {/* Collaboration CTA */}
        <section
          aria-labelledby="collab-cta-heading"
          className="mt-10 border border-white/30 bg-[#0b0b0b] p-4 sm:mt-14 sm:p-6 md:p-8"
        >
          <p className="m-0 text-[.72rem] uppercase tracking-[.14em] text-[#8a8a8a]">
            Open Collaboration
          </p>
          <h2
            id="collab-cta-heading"
            className="mt-2.5 text-[clamp(1.25rem,2.4vw,2rem)] font-semibold tracking-[-.03em] text-white sm:mt-3"
          >
            Want to collaborate or build this spec? Let&apos;s talk
          </h2>
          <p className="mt-2 text-sm leading-[1.6] text-[#aaa]">
            Have a better approach for the stuck points or want to co-build a
            prototype? Reach out directly with notes or questions.
          </p>
          <div className="mt-5 sm:mt-6">
            <a
              href={mailtoHref}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-white bg-white px-6 text-[.75rem] font-semibold uppercase tracking-[.14em] text-black no-underline transition-colors hover:bg-transparent hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 sm:w-auto"
            >
              <span>Start collaboration thread</span>
              <ArrowUpRightIcon />
            </a>
          </div>
        </section>
      </article>
  );
}
