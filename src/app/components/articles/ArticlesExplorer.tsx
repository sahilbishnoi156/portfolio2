"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ArticleCategory, ArticleMeta } from "@/lib/content";
import { formatDisplayDate } from "@/lib/date";
import { formatReadingTime } from "@/lib/readingTime";
import { RightArrowIcon } from "../projects/ProjectIcons";
import { MiddleDotIcon } from "../icons/InterfaceIcons";

const ACRONYMS = new Set(["ai", "ui", "ux", "api", "cli", "css", "db", "ml", "os", "p2p", "sql"]);

function formatCategoryLabel(category: string): string {
  return category
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function ReadingMeta({
  readingTime,
  date,
}: {
  readingTime: string;
  date: string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm tracking-[0.06em] font-semibold uppercase  text-[#8a8a8a] ">
      <span className="inline-flex items-center gap-1.5 text-[#ccc]">
        <svg
          viewBox="0 0 24 24"
          width="15"
          height="15"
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
        <span>{formatReadingTime(readingTime)}</span>
      </span>
      <MiddleDotIcon className="size-3 text-[#666]" />
      <time dateTime={date}>{formatDisplayDate(date)}</time>
    </div>
  );
}

function ArticlePreview({
  article,
  index,
}: {
  article: ArticleMeta;
  index: number;
}) {
  if (article.cover) {
    return (
      <div className="relative aspect-video w-full overflow-hidden border border-white/16 bg-[#050505]">
        <Image
          src={article.cover}
          alt={`${article.title} preview`}
          fill
          loading={index < 3 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : undefined}
          sizes="(max-width: 48rem) 100vw, (max-width: 64rem) 46vw, 31vw"
          className="object-contain grayscale transition-all duration-300 group-hover:grayscale-0"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex aspect-video w-full flex-col justify-between border border-white/16 bg-[linear-gradient(150deg,#141414,#070707)] p-4"
    >
      <div className="flex items-center justify-between text-[.66rem] uppercase tracking-[.16em] text-[#8a8a8a]">
        <span>{formatCategoryLabel(article.category)}</span>
        <span>{formatReadingTime(article.readingTime)}</span>
      </div>
      <div className="my-auto py-2">
        <p className="m-0 line-clamp-2 text-xs leading-[1.5] text-white/60">
          {article.description}
        </p>
      </div>
      <div className="text-[.62rem] uppercase tracking-[.14em] text-[#777]">
        {formatDisplayDate(article.date)}
      </div>
    </div>
  );
}

export function ArticlesExplorer({ articles }: { articles: readonly ArticleMeta[] }) {
  const [category, setCategory] = useState<"all" | ArticleCategory>("all");
  const [query, setQuery] = useState("");

  const categoryOptions = useMemo(() => {
    const seen = new Set<string>();
    const dynamic: { label: string; value: ArticleCategory }[] = [];
    for (const article of articles) {
      const cat = article.category.trim().toLowerCase();
      if (!cat || seen.has(cat)) continue;
      seen.add(cat);
      dynamic.push({ label: formatCategoryLabel(cat), value: cat });
    }
    dynamic.sort((a, b) => a.label.localeCompare(b.label));
    return [{ label: "All", value: "all" as const }, ...dynamic];
  }, [articles]);

  const activeCategory =
    category === "all" || categoryOptions.some((opt) => opt.value === category)
      ? category
      : "all";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCat =
        activeCategory === "all" || article.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.description.toLowerCase().includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, activeCategory, query]);

  return (
    <div className="mt-8 sm:mt-12">
      {/* Category pills & search */}
      <div className="flex flex-col justify-between gap-3 border-b border-white/16 pb-4 sm:gap-4 sm:pb-6 md:flex-row md:items-center">
        <div
          role="group"
          aria-label="Filter articles by category"
          className="flex flex-wrap gap-1.5 sm:gap-2"
        >
          {categoryOptions.map((opt) => {
            const active = activeCategory === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(opt.value)}
                className={`cursor-pointer border border-white/16 px-3 py-1.5 text-xs font-bold uppercase tracking-[.0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 sm:px-4 sm:py-2  ${active
                  ? "bg-white text-black"
                  : "bg-transparent text-[#aaa] hover:border-white/40 hover:text-white"
                  }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <label className="relative block w-full md:w-1/4">
          <span className="sr-only">Search articles</span>
          <input
            type="search"
            data-article-search="true"
            aria-keyshortcuts="/"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles or tags..."
            className="min-h-10 w-full border border-white/16 bg-[#0a0a0a] px-3.5 text-sm text-white placeholder:text-[#8a8a8a] focus:border-white focus:outline-none"
          />
        </label>
      </div>

      {/* Article cards: 1 col small, 2 cols medium, 3 cols large */}
      {filtered.length === 0 ? (
        <p className="py-10 text-sm text-[#8a8a8a] sm:py-16">
          No articles match the current filter.
        </p>
      ) : (
        <ul className="m-0 mt-8 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filtered.map((article, index) => {
            const visibleTags = article.tags.slice(0, 3);
            const extraCount = article.tags.length - visibleTags.length;

            return (
              <li key={article.slug} className="flex">
                <Link
                  href={`/articles/${article.slug}`}
                  className="group flex w-full flex-col justify-between gap-5 border border-white/16 bg-[#080808] p-4 no-underline transition-colors hover:border-white/35 hover:bg-[#0c0c0c] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 sm:p-5"
                >
                  <div>
                    <ArticlePreview article={article} index={index} />

                    <h2 className="m-0 mt-4 text-[clamp(1.15rem,2vw,1.5rem)] leading-[1.18] font-semibold tracking-[-.03em] text-white">
                      {article.title}
                    </h2>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-[1.6] text-[#aaa]">
                      {article.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    {visibleTags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[.78rem] font-normal uppercase tracking-[.12em] text-[#8a8a8a]">
                        {visibleTags.map((tag) => (
                          <span key={tag}>#{tag}</span>
                        ))}
                        {extraCount > 0 && (
                          <span className="text-[#666]">+{extraCount}</span>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="inline-flex min-h-10 shrink-0 items-center gap-2 border border-white/25 bg-transparent px-5 py-1.5 text-sm font-bold uppercase tracking-[.06em] text-white transition-colors group-hover:border-white group-hover:bg-white group-hover:text-black">
                        <span>Read</span>
                        <RightArrowIcon />
                      </span>
                      <ReadingMeta
                        readingTime={article.readingTime}
                        date={article.date}
                      />
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
