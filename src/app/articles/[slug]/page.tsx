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
import { ArticleReactions } from "../../components/articles/ArticleReactions";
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

      <article className="mx-auto w-full max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]">
          <Link
            href="/articles"
            className="text-[#aaa] no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            ← All articles
          </Link>
          <div className="flex items-center gap-4 text-[#8a8a8a]">
            <span>{article.readingTime}</span>
            <time dateTime={article.date}>{article.date}</time>
          </div>
        </div>

        <header className="mt-10">
          <div className="flex flex-wrap items-center gap-3 text-[.62rem] uppercase tracking-[.16em]">
            <span className="border border-white/20 px-2.5 py-1 text-white">
              {article.category}
            </span>
            {article.tags.map((tag) => (
              <span key={tag} className="text-[#8a8a8a]">
                #{tag}
              </span>
            ))}
          </div>

          <h1 className="mt-6 text-[clamp(2.1rem,4.8vw,3.6rem)] leading-[1.02] font-[650] tracking-[-.04em] text-white">
            {article.title}
          </h1>

          <p className="mt-5 text-[clamp(1rem,1.3vw,1.2rem)] leading-[1.55] text-[#aaa]">
            {article.description}
          </p>
        </header>

        <div className="mt-10 border-t border-white/16 pt-8">
          <MdxContent source={article.content} />
        </div>

        <ArticleReactions slug={article.slug} />

        <GiscusComments slug={article.slug} />

        <NewsletterSignup />
      </article>
    </>
  );
}
