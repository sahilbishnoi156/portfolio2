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

    const canLoadCustomTheme =
      window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const theme = canLoadCustomTheme
      ? `${window.location.origin}/giscus-theme.css`
      : "transparent_dark";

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
    script.setAttribute("data-reactions-enabled", "1");
    script.setAttribute("data-emit-metadata", "0");
    script.setAttribute("data-input-position", "top");
    script.setAttribute("data-theme", theme);
    script.setAttribute("data-lang", "en");
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [configured, slug]);

  return (
    <section
      aria-labelledby="comments-heading"
      className="mt-8 border-t border-white/16 pt-6 sm:mt-10 sm:pt-8 lg:mt-0 lg:flex lg:max-h-[calc(100svh-7.5rem)] lg:flex-col lg:border-t-0 lg:border-l lg:border-white/16 lg:pt-0 lg:pl-8"
    >
      <div className="flex shrink-0 flex-wrap items-baseline justify-between gap-2 lg:border-b lg:border-white/12 lg:pb-3.5">
        <h2
          id="comments-heading"
          className="m-0 text-sm font-semibold uppercase tracking-[.16em] text-white"
        >
          Reactions &amp; Discussion
        </h2>
      </div>

      <div
        ref={containerRef}
        data-giscus-ready="true"
        className="mt-4 min-w-0 sm:mt-5 lg:mt-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pr-1"
      >
        {!configured && (
          <p className="m-0 text-sm leading-[1.6] text-[#aaa]">
            Comments are not enabled right now.
          </p>
        )}
      </div>
    </section>
  );
}
