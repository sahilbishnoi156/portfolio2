"use client";

import { useEffect, useRef } from "react";

const GISCUS_REPO = process.env.NEXT_PUBLIC_GISCUS_REPO;
const GISCUS_REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
const GISCUS_CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY;
const GISCUS_CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;

export function GiscusComments({ slug }: { slug: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const configured = Boolean(
    GISCUS_REPO && GISCUS_REPO_ID && GISCUS_CATEGORY && GISCUS_CATEGORY_ID,
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!configured || !container) return;

    container.innerHTML = "";
    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.setAttribute("data-repo", GISCUS_REPO!);
    script.setAttribute("data-repo-id", GISCUS_REPO_ID!);
    script.setAttribute("data-category", GISCUS_CATEGORY!);
    script.setAttribute("data-category-id", GISCUS_CATEGORY_ID!);
    script.setAttribute("data-mapping", "specific");
    script.setAttribute("data-term", slug);
    script.setAttribute("data-strict", "1");
    script.setAttribute("data-reactions-enabled", "0");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "top");
    script.setAttribute("data-theme", "dark_high_contrast");
    script.setAttribute("data-lang", "en");
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [configured, slug]);

  return (
    <section
      aria-labelledby="comments-heading"
      className="mt-12 border-t border-white/16 pt-10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="comments-heading"
          className="m-0 text-sm font-semibold uppercase tracking-[.16em] text-white"
        >
          Discussion
        </h2>
        <p className="m-0 text-[.65rem] uppercase tracking-[.14em] text-[#8a8a8a]">
          GitHub Discussions OAuth · Sanitized, rate-limited &amp; zero-spam
        </p>
      </div>

      <div
        ref={containerRef}
        data-giscus-ready="true"
        className="mt-6 border border-white/16 bg-[#080808] p-6"
      >
        {!configured && (
          <p className="m-0 text-sm leading-[1.6] text-[#aaa]">
            GitHub Discussions comment thread is ready for OAuth integration
            (sanitized, rate-limited, and zero-spam). Set{" "}
            <code className="border border-white/16 bg-[#141414] px-1.5 py-0.5 font-mono text-xs text-white">
              NEXT_PUBLIC_GISCUS_*
            </code>{" "}
            environment variables to connect a repository discussion category.
          </p>
        )}
      </div>
    </section>
  );
}
