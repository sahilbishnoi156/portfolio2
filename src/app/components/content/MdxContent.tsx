import { MDXRemote } from "next-mdx-remote/rsc";
import type { ComponentPropsWithoutRef } from "react";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";

const mdxComponents = {
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2
      className="mt-12 mb-4 border-b border-white/16 pb-3 text-[clamp(1.35rem,2.4vw,1.9rem)] font-semibold tracking-[-.03em] text-white"
      {...props}
    />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3
      className="mt-8 mb-3 text-[clamp(1.1rem,1.6vw,1.35rem)] font-semibold tracking-[-.02em] text-white"
      {...props}
    />
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <p
      className="my-5 text-[clamp(.98rem,1.1vw,1.06rem)] leading-[1.78] text-[#d4d4d4]"
      {...props}
    />
  ),
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul
      className="my-5 list-disc space-y-2.5 pl-6 text-[clamp(.98rem,1.1vw,1.06rem)] leading-[1.75] text-[#d4d4d4]"
      {...props}
    />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className="my-5 list-decimal space-y-2.5 pl-6 text-[clamp(.98rem,1.1vw,1.06rem)] leading-[1.75] text-[#d4d4d4]"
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
      className="border-b border-white/40 text-white no-underline transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
      {...props}
    />
  ),
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className="my-6 border-l-2 border-white/40 pl-5 text-[#bbb] italic"
      {...props}
    />
  ),
  hr: () => <hr className="my-10 border-0 border-t border-white/16" />,
  pre: (
    props: ComponentPropsWithoutRef<"pre"> & { "data-language"?: string },
  ) => {
    const lang = props["data-language"];
    return (
      <div className="my-7 overflow-hidden border border-white/16 bg-[#0a0a0a]">
        {lang && (
          <div className="flex items-center justify-between border-b border-white/16 bg-[#111] px-4 py-2 font-mono text-[.65rem] uppercase tracking-[.16em] text-[#999]">
            <span>{lang}</span>
          </div>
        )}
        <pre
          {...props}
          className="m-0 overflow-x-auto p-4 font-mono text-[.86rem] leading-[1.65]"
        />
      </div>
    );
  },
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
    <div className="my-6 overflow-x-auto border border-white/16">
      <table className="w-full border-collapse text-left text-sm" {...props} />
    </div>
  ),
  th: (props: ComponentPropsWithoutRef<"th">) => (
    <th
      className="border-b border-white/16 bg-[#111] px-4 py-2.5 text-[.68rem] uppercase tracking-[.14em] text-[#aaa]"
      {...props}
    />
  ),
  td: (props: ComponentPropsWithoutRef<"td">) => (
    <td className="border-b border-white/10 px-4 py-2.5 text-[#d4d4d4]" {...props} />
  ),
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
