import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import "katex/dist/katex.min.css";
import { getAllArticles, getArticleBySlug } from "@/lib/content";
import { serializeJsonLd } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/data/site";
import { SubpageShell } from "../../components/layout/SubpageShell";
import { MdxContent } from "../../components/content/MdxContent";
import { GiscusComments } from "../../components/articles/GiscusComments";
import { NewsletterSignup } from "../../components/newsletter/NewsletterSignup";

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

  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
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
      title: article.title,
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
    <SubpageShell>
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
      className="mx-auto w-full max-w-3xl border-t border-white/16 pt-8 text-sm text-[#888]"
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

      <article className="mx-auto w-full max-w-7xl min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/16 pb-4 text-[.72rem] uppercase tracking-[.14em] sm:gap-4 sm:pb-6 sm:text-[.75rem] sm:tracking-[.16em]">
          <Link
            href="/articles"
            className="text-[#aaa] no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            ← All articles
          </Link>
          <div className="flex items-center gap-3 text-[#8a8a8a] sm:gap-4">
            <span>{article.readingTime}</span>
            <time dateTime={article.date}>{article.date}</time>
          </div>
        </div>

        <header className="mt-6 sm:mt-10">
          <div className="flex flex-wrap items-center gap-2 text-[.72rem] uppercase tracking-[.12em] sm:gap-3 sm:text-[.75rem]">
            <span className="border border-white/20 px-2 py-0.5 text-white sm:px-2.5 sm:py-1">
              {article.category}
            </span>
            {article.tags.map((tag) => (
              <span key={tag} className="text-[#8a8a8a]">
                #{tag}
              </span>
            ))}
          </div>

          <h1 className="mt-4 break-words text-[clamp(1.75rem,5.5vw,3.6rem)] leading-[1.04] font-[650] tracking-[-.04em] text-white sm:mt-6">
            {article.title}
          </h1>

          <p className="mt-3 text-[clamp(.95rem,1.3vw,1.2rem)] leading-[1.55] text-[#aaa] sm:mt-5">
            {article.description}
          </p>
        </header>

        <div className="mt-6 border-t border-white/16 pt-5 sm:mt-10 sm:pt-8">
          <MdxContent source={article.content} />
        </div>

        <GiscusComments slug={article.slug} />

        <NewsletterSignup />
      </article>
    </>
  );
}
