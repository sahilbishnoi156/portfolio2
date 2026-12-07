import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import "katex/dist/katex.min.css";
import { getAllArticles, getArticleBySlug } from "@/lib/content";
import { formatDisplayDate } from "@/lib/date";
import { formatReadingTime } from "@/lib/readingTime";
import { serializeJsonLd } from "@/lib/seo";
import { RSS_FEED_ALTERNATES, SITE_NAME, SITE_URL } from "@/data/site";
import { SubpageShell } from "../../components/layout/SubpageShell";
import { MdxContent } from "../../components/content/MdxContent";
import { GiscusComments } from "../../components/articles/GiscusComments";

export function generateStaticParams() {
  return getAllArticles().map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: "Article Not Found" };
  }

  const url = `${SITE_URL}/articles/${article.slug}`;
  const metaTitle = article.seoTitle ?? article.title;

  return {
    title: metaTitle,
    description: article.description,
    alternates: { canonical: url, types: RSS_FEED_ALTERNATES },
    openGraph: {
      title: metaTitle,
      description: article.description,
      url,
      siteName: SITE_NAME,
      type: "article",
      publishedTime: article.date,
      authors: [SITE_NAME],
      tags: [...article.tags],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: article.description,
      creator: "@sahilbishnoi__",
    },
  };
}

export default function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <SubpageShell newsletter>
      <Suspense fallback={<ArticleFallback />}>
        <ArticleContent params={params} />
      </Suspense>
    </SubpageShell>
  );
}

function ArticleFallback() {
  return (
    <p
      role="status"
      className="w-full border-t border-white/16 pt-8 text-sm text-[#888]"
    >
      Loading article…
    </p>
  );
}

async function ArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const url = `${SITE_URL}/articles/${article.slug}`;
  const techArticleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    description: article.description,
    datePublished: article.date,
    dateModified: article.date,
    url,
    keywords: article.tags.join(", "),
    articleSection: article.category,
    author: {
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(techArticleJsonLd) }}
      />

      <article className="w-full min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/16 pb-4 text-xs font-semibold uppercase tracking-[.06em] sm:gap-4 sm:pb-6">
          <Link
            href="/articles"
            className="text-[#aaa] no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 flex  items-center gap-2 shrink-0"
          >
            <svg xmlns="http://w3.org" width="28" height="16" viewBox="0 0 36 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="31" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>

            <span>All articles</span>
          </Link>
          <div className="flex items-center gap-2.5 text-[#8a8a8a] sm:gap-3">
            <span className="inline-flex items-center gap-1.5 text-[#ccc]">
              <svg
                viewBox="0 0 24 24"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{formatReadingTime(article.readingTime)}</span>
            </span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <time dateTime={article.date}>{formatDisplayDate(article.date)}</time>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 items-start gap-10 sm:mt-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0">
            <header>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[.06em] sm:gap-3">
                <span className="border border-white/20 px-2 py-0.5 text-white sm:px-2.5 sm:py-1">
                  {article.category}
                </span>
                {article.tags.map((tag) => (
                  <span key={tag} className="text-[#8a8a8a]">
                    #{tag}
                  </span>
                ))}
              </div>

              <h1 className="mt-4 break-words text-[clamp(1.75rem,4.5vw,3.35rem)] leading-[1.04] font-[650] tracking-[-.04em] text-white sm:mt-6">
                {article.title}
              </h1>

              <p className="mt-3 text-[clamp(.95rem,1.3vw,1.2rem)] leading-[1.55] text-[#aaa] sm:mt-5">
                {article.description}
              </p>


            </header>

            <div className="mt-6 border-t border-white/16">
              <MdxContent source={article.content} />
            </div>
          </div>

          <aside
            aria-label="Reactions and discussion"
            className="min-w-0 lg:sticky lg:top-25"
          >
            <GiscusComments slug={article.slug} />
          </aside>
        </div>
      </article>
    </>
  );
}
