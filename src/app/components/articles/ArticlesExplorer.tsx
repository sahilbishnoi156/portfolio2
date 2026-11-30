"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ArticleCategory, ArticleMeta } from "@/lib/content";

const CATEGORY_OPTIONS: readonly { label: string; value: "all" | ArticleCategory }[] = [
  { label: "All", value: "all" },
  { label: "System Design", value: "system-design" },
  { label: "Cybersecurity", value: "cybersecurity" },
  { label: "Math Behind UI", value: "math-behind-ui" },
  { label: "Engineering", value: "engineering" },
];

const CATEGORY_LABELS: Record<ArticleCategory, string> = {
  "system-design": "System Design",
  cybersecurity: "Cybersecurity",
  "math-behind-ui": "Math Behind UI",
  engineering: "Engineering",
};

export function ArticlesExplorer({ articles }: { articles: readonly ArticleMeta[] }) {
  const [category, setCategory] = useState<"all" | ArticleCategory>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCat = category === "all" || article.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.description.toLowerCase().includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, category, query]);

  return (
    <div className="mt-8 sm:mt-12">
      {/* Category pills & search */}
      <div className="flex flex-col justify-between gap-3 border-b border-white/16 pb-4 sm:gap-4 sm:pb-6 md:flex-row md:items-center">
        <div
          role="group"
          aria-label="Filter articles by category"
          className="flex flex-wrap gap-1.5 sm:gap-2"
        >
          {CATEGORY_OPTIONS.map((opt) => {
            const active = category === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(opt.value)}
                className={`cursor-pointer border border-white/16 px-3 py-1.5 text-[.72rem] uppercase tracking-[.12em] transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 sm:px-4 sm:py-2 sm:text-[.75rem] sm:tracking-[.14em] ${
                  active
                    ? "bg-white text-black"
                    : "bg-transparent text-[#aaa] hover:border-white/40 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <label className="relative block w-full md:w-72">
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

      {/* Article cards */}
      {filtered.length === 0 ? (
        <p className="py-10 text-sm text-[#8a8a8a] sm:py-16">
          No articles match the current filter.
        </p>
      ) : (
        <ul className="m-0 list-none p-0">
          {filtered.map((article) => (
            <li key={article.slug} className="border-b border-white/16">
              <Link
                href={`/articles/${article.slug}`}
                className="group block py-5 no-underline transition-colors hover:bg-white/[.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white sm:py-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[.72rem] uppercase tracking-[.12em] text-[#8a8a8a] sm:gap-3 sm:text-[.75rem] sm:tracking-[.14em]">
                  <span className="border border-white/20 px-2 py-0.5 text-white sm:px-2.5 sm:py-1">
                    {CATEGORY_LABELS[article.category]}
                  </span>
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span>{article.readingTime}</span>
                    <time dateTime={article.date}>{article.date}</time>
                  </div>
                </div>

                <h2 className="mt-3 text-[clamp(1.25rem,4.5vw,2.25rem)] leading-[1.12] font-semibold tracking-[-.03em] text-white transition-transform duration-300 group-hover:translate-x-1 sm:mt-4">
                  {article.title}
                </h2>

                <p className="mt-2 max-w-3xl text-[clamp(.9rem,1.1vw,1rem)] leading-[1.6] text-[#aaa] sm:mt-3">
                  {article.description}
                </p>

                {article.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
                    {article.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[.7rem] uppercase tracking-[.12em] text-[#8a8a8a] sm:text-[.72rem]"
                      >
                        #{tag}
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
  );
}
