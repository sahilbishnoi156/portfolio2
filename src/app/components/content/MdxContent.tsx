import { MDXRemote } from "next-mdx-remote/rsc";
import Image from "next/image";
import type { ComponentPropsWithoutRef } from "react";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";
import { assertMdxAsset } from "@/lib/mdxAssetGuard";
import {
  ActionLink,
  Callout,
  Compare,
  LinkCard,
  LinkRow,
  MediaSplit,
  Step,
  Steps,
} from "./MdxBlocks";
import { CodeTabs, MdxCodeBlock, TabItem } from "./MdxInteractive";
import { MdxGif, MdxImage, MdxSvg, MdxVideo, VideoGallery } from "./MdxMedia";

const mdxComponents = {
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2
      className="mt-8 mb-3 border-b border-white/16 pb-2 text-[clamp(1.25rem,2.4vw,1.9rem)] font-semibold tracking-[-.03em] text-white sm:mt-12 sm:mb-4 sm:pb-3"
      {...props}
    />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3
      className="mt-6 mb-2 text-[clamp(1.05rem,1.6vw,1.35rem)] font-semibold tracking-[-.02em] text-white sm:mt-8 sm:mb-3"
      {...props}
    />
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <p
      className="my-4 text-[clamp(.95rem,1.1vw,1.06rem)] leading-[1.7] text-[#d4d4d4] sm:my-5 sm:leading-[1.78]"
      {...props}
    />
  ),
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul
      className="my-4 list-disc space-y-2 pl-5 text-[clamp(.95rem,1.1vw,1.06rem)] leading-[1.7] text-[#d4d4d4] sm:my-5 sm:space-y-2.5 sm:pl-6 sm:leading-[1.75]"
      {...props}
    />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className="my-4 list-decimal space-y-2 pl-5 text-[clamp(.95rem,1.1vw,1.06rem)] leading-[1.7] text-[#d4d4d4] sm:my-5 sm:space-y-2.5 sm:pl-6 sm:leading-[1.75]"
      {...props}
    />
  ),
  li: (props: ComponentPropsWithoutRef<"li">) => (
    <li className="pl-1 marker:text-[#8a8a8a]" {...props} />
  ),
  strong: (props: ComponentPropsWithoutRef<"strong">) => (
    <strong className="font-semibold text-white" {...props} />
  ),
  a: (props: ComponentPropsWithoutRef<"a">) => (
    <a
      className="border-b border-white/40 break-words text-white no-underline transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
      {...props}
    />
  ),
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className="my-5 border-l-2 border-white/40 pl-4 text-[#bbb] italic sm:my-6 sm:pl-5"
      {...props}
    />
  ),
  hr: () => <hr className="my-7 border-0 border-t border-white/16 sm:my-10" />,
  pre: (
    props: ComponentPropsWithoutRef<"pre"> & { "data-language"?: string },
  ) => <MdxCodeBlock lang={props["data-language"]} {...props} />,
  code: (props: ComponentPropsWithoutRef<"code">) => {
    const isBlock = "data-language" in props || "data-theme" in props;
    if (isBlock) {
      return <code {...props} />;
    }
    return (
      <code
        className="border border-white/16 bg-[#141414] px-1.5 py-0.5 font-mono text-[.86em] text-white"
        {...props}
      />
    );
  },
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <div className="my-5 overflow-x-auto border border-white/16 sm:my-6">
      <table className="w-full border-collapse text-left text-xs sm:text-sm" {...props} />
    </div>
  ),
  th: (props: ComponentPropsWithoutRef<"th">) => (
    <th
      className="border-b border-white/16 bg-[#111] px-3 py-2 text-xs font-semibold uppercase tracking-[.06em] text-[#aaa] sm:px-4 sm:py-2.5"
      {...props}
    />
  ),
  td: (props: ComponentPropsWithoutRef<"td">) => (
    <td className="border-b border-white/10 px-3 py-2 text-[#d4d4d4] sm:px-4 sm:py-2.5" {...props} />
  ),
  // Guard plain markdown images `![alt](/path)` using inline-safe span so <p> never wraps <figure>
  img: ({ src, alt }: ComponentPropsWithoutRef<"img">) => {
    if (typeof src !== "string" || !src.trim()) return null;
    const { isExternal } = assertMdxAsset(src, "image");
    const safeAlt =
      typeof alt === "string" && alt.trim() ? alt : "Article illustration";
    return (
      <span className="relative my-5 block aspect-video w-full overflow-hidden border border-white/16 bg-[#080808]">
        <Image
          src={src}
          alt={safeAlt}
          fill
          unoptimized={isExternal}
          quality={75}
          sizes="(max-width: 64rem) 100vw, 72vw"
          className="object-cover"
        />
      </span>
    );
  },
  MdxImage,
  MdxVideo,
  VideoGallery,
  MdxGif,
  MdxSvg,
  Callout,
  Steps,
  Step,
  Compare,
  LinkCard,
  ActionLink,
  LinkRow,
  MediaSplit,
  CodeTabs,
  TabItem,
};

export async function MdxContent({ source }: { source: string }) {
  "use cache";
  return (
    <div className="mdx-prose">
      <MDXRemote
        source={source}
        components={mdxComponents}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm, remarkMath],
            rehypePlugins: [
              rehypeKatex,
              [
                rehypePrettyCode,
                {
                  theme: "github-dark-high-contrast",
                  keepBackground: false,
                },
              ],
            ],
          },
        }}
      />
    </div>
  );
}
