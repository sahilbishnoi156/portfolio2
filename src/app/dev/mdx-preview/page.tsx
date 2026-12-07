import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "katex/dist/katex.min.css";
import { SubpageShell } from "@/app/components/layout/SubpageShell";
import { MdxContent } from "@/app/components/content/MdxContent";
import { ArrowLeftIcon } from "@/app/components/icons/InterfaceIcons";

export const metadata: Metadata = {
  title: "MDX Component Preview (Dev Only)",
  robots: { index: false, follow: false },
};

const PREVIEW_MDX = `
This dev-only page renders every custom MDX component, unified code tabs, video gallery layouts, link rows, KaTeX math, and asset guardrails live against \`MdxContent.tsx\`.

---

## 1. Action Links Above Media (\`<LinkRow />\` + \`<ActionLink />\`)

Place short links (\`Live\`, \`Code\`, \`Overview\`, \`X\`) cleanly in one responsive row without emojis right above video components. Custom SVG icons work via \`icon={...}\`.

<LinkRow>
  <ActionLink
    label="Live"
    href="https://nlargecorp.com/react-tiling-workspace/demo"
    icon={
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polygon points="5,3 13,8 5,13" />
      </svg>
    }
  />
  <ActionLink
    label="Code"
    href="https://github.com/sahilbishnoi156/react-tiling-workspace"
    icon={
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polyline points="5,4 1.5,8 5,12" />
        <polyline points="11,4 14.5,8 11,12" />
      </svg>
    }
  />
  <ActionLink label="Overview" href="https://nlargecorp.com/react-tiling-workspace" />
  <ActionLink label="X" href="https://x.sahilpoonia.dev" />
</LinkRow>

<VideoGallery heading="Hover any video to toggle Play / Pause" border>
  <MdxVideo
    title="01 — Full-Width Responsive Video"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/hero-image.avif"
    caption="Single item renders full width with a centered monochrome play/pause overlay."
  />
</VideoGallery>

---

## 2. Generalized \`<VideoGallery />\` Layouts (2, 3, and 2x2)

Automatically adapts by item count: \`1\` = full width, \`2\` = 2 side-by-side, \`3\` = 3 side-by-side, \`4\` = 2x2 grid — always stacking full width on mobile.

<VideoGallery heading="2 Videos Side-by-Side (Bordered + Per-Item Titles)" border>
  <MdxVideo
    title="Before — Unnormalized"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/hero-image.avif"
    caption="Splits accumulate horizontally."
  />
  <MdxVideo
    title="After — Normalized"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/outside-work/electronics.webp"
    caption="Same-direction splits flatten into clean siblings."
  />
</VideoGallery>

<VideoGallery heading="3 Videos Side-by-Side (Unbordered)" >
  <MdxVideo
    title="Desktop"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/hero-image.avif"
  />
  <MdxVideo
    title="Tablet"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/outside-work/electronics.webp"
  />
  <MdxVideo
    title="Mobile"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/hero-image.avif"
  />
</VideoGallery>

<VideoGallery heading="4 Items — 2x2 Grid" border>
  <MdxVideo
    title="Split Drag"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/hero-image.avif"
  />
  <MdxVideo
    title="Snap Fold"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/outside-work/electronics.webp"
  />
  <MdxVideo
    title="Top Bar Dock"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/hero-image.avif"
  />
  <MdxVideo
    title="Mobile Liquid Bar"
    src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    poster="/outside-work/electronics.webp"
  />
</VideoGallery>

---

## 3. Unified Code Block & Inline Tabs (\`<CodeTabs />\` + \`$ \` Prompt)

Package manager tabs sit inline right after \`BASH\` inside a single header bar with one shared \`Copy\` button. Copied text omits the visual \`$ \` prompt cleanly.

<CodeTabs lang="bash">
  <TabItem label="npm">

\`\`\`bash
npm install react-tiling-workspace
\`\`\`

  </TabItem>
  <TabItem label="pnpm">

\`\`\`bash
pnpm add react-tiling-workspace
\`\`\`

  </TabItem>
  <TabItem label="yarn">

\`\`\`bash
yarn add react-tiling-workspace
\`\`\`

  </TabItem>
</CodeTabs>

\`\`\`tsx
"use client";
import "react-tiling-workspace/theme.css";
import { TilingWorkspace } from "react-tiling-workspace";

export function Demo() {
  return <TilingWorkspace panels={[]} />;
}
\`\`\`

---

## 4. Callout Variants

<Callout type="note" title="Note — Editorial Callout">
  Use \`type="note"\` for neutral architectural context or background notes.
</Callout>

<Callout type="tip" title="Tip — Pro Optimization">
  Use \`type="tip"\` for performance wins, compression commands, or helpful shortcuts.
</Callout>

<Callout type="warn" title="Warning — Asset Guardrails Active">
  Local assets inside \`public/\` are checked during development & build. Oversized images (> 500 KB), videos (> 4 MB), GIFs (> 750 KB), or SVGs (> 80 KB) throw an explicit error overlay.
</Callout>

<Callout type="bug" title="Gotcha — Hysteresis Boundary">
  Use \`type="bug"\` to document tricky edge cases and how you solved them.
</Callout>

---

## 5. Guarded Images (\`<MdxImage />\` & Plain Markdown)

<MdxImage
  src="/hero-image.avif"
  alt="Monochrome detail of two hands reaching toward each other"
  aspect="16/9"
  caption="Fig 01 — Rendered via <MdxImage /> with 16/9 aspect lock (zero CLS) and automatic size/format verification."
/>

![Electronics workbench experiment](/outside-work/electronics.webp)

---

## 6. Side-by-Side Comparison (\`<Compare />\`)

<Compare leftTitle="Before — Raw Split Tree" rightTitle="After — Normalized Tree">
  <div>Nested horizontal splits pile up across drags and bloat tree depth past usable pane widths.</div>
  <div>Same-direction ancestors flatten automatically into siblings, capped strictly at 4 levels.</div>
</Compare>

---

## 7. Numbered Walkthrough (\`<Steps />\` + \`<Step />\`)

<Steps>
  <Step number="01" title="Compress & Place Media in public/">
    Put optimized \`.avif\`/\`.webp\` images (\`<= 500 KB\`), \`.mp4\`/\`.webm\` videos (\`<= 4 MB\`), or \`.svg\` diagrams (\`<= 80 KB\`) under \`public/articles/<slug>/\`.
  </Step>
  <Step number="02" title="Author Using content/ARTICLE_TEMPLATE.mdx">
    Copy the frontmatter schema and drop components with blank lines around JSX blocks.
  </Step>
  <Step number="03" title="Verify Before Pushing">
    Run \`npm run lint && npm run typecheck && npm run build && npm test\` to confirm zero broken links or unoptimized assets.
  </Step>
</Steps>

---

## 8. Link Cards (\`<LinkCard />\`)

<LinkCard
  badge="Open Source · MIT"
  title="sahilbishnoi156/react-tiling-workspace"
  description="Zero-dependency recursive tiling workspace for React >= 18 with magnetic snap-folding and a <1024px liquid mobile bar."
  href="https://github.com/sahilbishnoi156/react-tiling-workspace"
/>

<LinkCard
  badge="Template"
  title="Explore Published Articles"
  description="Internal link variant for connecting companion engineering notes."
  href="/articles"
/>

---

## 9. Shiki Code, GFM Tables & KaTeX Math

Damping ratio formula: $\\zeta = \\frac{c}{2\\sqrt{mk}}$

$$
C_{\\text{total}} = \\lambda_w \\cdot \\mathbb{E}[F(u_{\\text{push}})] \\cdot c_{\\text{write}} + \\lambda_r \\cdot (c_{\\text{read}} + K_{\\text{celeb}} \\cdot c_{\\text{merge}})
$$

| Component | Allowed Format | Hard Limit |
| :--- | :--- | :--- |
| \`MdxImage\` | \`.avif\`, \`.webp\`, \`.png\`, \`.jpg\` | \`500 KB\` |
| \`MdxVideo\` | \`.mp4\`, \`.webm\` | \`4 MB\` |
| \`MdxGif\` | \`.gif\`, \`.webp\` | \`750 KB\` |
| \`MdxSvg\` | \`.svg\` | \`80 KB\` |
`;

export default function MdxPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <SubpageShell>
      <article className="mx-auto w-full max-w-7xl min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/16 pb-4 text-[.72rem] uppercase tracking-[.14em] sm:pb-6 sm:text-[.75rem]">
          <Link
            href="/articles"
            className="text-[#aaa] no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <ArrowLeftIcon />
            Back to articles
          </Link>
          <span className="border border-white/25 px-2 py-0.5 text-white">
            DEV ONLY · MDX PREVIEW
          </span>
        </div>

        <header className="mt-6 sm:mt-10">
          <h1 className="m-0 text-[clamp(1.8rem,4.5vw,3.2rem)] leading-[1.04] font-[650] tracking-[-.04em] text-white">
            MDX Component Showcase
          </h1>
          <p className="mt-3 text-[clamp(.95rem,1.25vw,1.1rem)] leading-[1.55] text-[#aaa]">
            Live preview of all custom components documented in{" "}
            <code className="border border-white/16 bg-[#141414] px-1.5 py-0.5 font-mono text-[.86em] text-white">
              content/ARTICLE_TEMPLATE.mdx
            </code>
            . Automatically returns 404 in production builds.
          </p>
        </header>

        <div className="mt-6 border-t border-white/16 pt-6 sm:mt-8 sm:pt-8">
          <MdxContent source={PREVIEW_MDX} />
        </div>
      </article>
    </SubpageShell>
  );
}
