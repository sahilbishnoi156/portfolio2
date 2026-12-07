import Image from "next/image";
import { Children, type ReactNode } from "react";
import { assertMdxAsset } from "@/lib/mdxAssetGuard";
import { MdxVideoClient, VideoGalleryProvider } from "./MdxInteractive";

type AspectPreset = "16/9" | "16/10" | "4/3" | "1/1" | "21/9" | "9/16";

const ASPECT_CSS: Record<AspectPreset, string> = {
  "16/9": "16 / 9",
  "16/10": "16 / 10",
  "4/3": "4 / 3",
  "1/1": "1 / 1",
  "21/9": "21 / 9",
  "9/16": "9 / 16",
};

export interface VideoGalleryItem {
  src: string;
  poster?: string;
  title?: string;
  caption?: string;
  aspect?: AspectPreset;
  fit?: "cover" | "contain";
  maxWidth?: string;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
}

/**
 * Optimized responsive image component for MDX.
 * Enforces format (.avif/.webp/.png/.jpg) and <= 500 KB file-size limit on local assets.
 */
export function MdxImage({
  src,
  alt,
  caption,
  aspect = "16/9",
  priority = false,
  fit = "cover",
}: {
  src: string;
  alt: string;
  caption?: string;
  aspect?: AspectPreset;
  priority?: boolean;
  fit?: "cover" | "contain";
}) {
  if (!alt || !alt.trim()) {
    throw new Error(`[MdxImage] Missing descriptive \`alt\` text for "${src}".`);
  }

  const { isExternal } = assertMdxAsset(src, "image");
  const ratio = ASPECT_CSS[aspect] ?? "16 / 9";

  return (
    <figure className="my-6 sm:my-8">
      <div
        className="relative w-full overflow-hidden border border-white/16 bg-[#080808]"
        style={{ aspectRatio: ratio }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          unoptimized={isExternal}
          quality={75}
          sizes="(max-width: 64rem) 100vw, 72vw"
          className={fit === "contain" ? "object-contain p-2" : "object-cover"}
        />
      </div>
      {caption && (
        <figcaption className="mt-2 text-[.72rem] tracking-[.06em] text-[#8a8a8a]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Guarded video player for MDX (.mp4 / .webm <= 4 MB).
 * Shows a monochrome blackish play/pause overlay on hover and pauses offscreen autoplay.
 */
export function MdxVideo({
  src,
  poster,
  title,
  caption,
  aspect = "16/9",
  fit = "cover",
  maxWidth,
  autoplay = false,
  loop = true,
  muted = true,
  controls = false,
}: VideoGalleryItem) {
  const { ext } = assertMdxAsset(src, "video");
  if (poster) {
    assertMdxAsset(poster, "image");
  }
  const mimeType = ext === ".webm" ? "video/webm" : "video/mp4";

  return (
    <MdxVideoClient
      src={src}
      poster={poster}
      title={title}
      caption={caption}
      aspect={ASPECT_CSS[aspect] ?? "16 / 9"}
      fit={fit}
      maxWidth={maxWidth}
      autoplay={autoplay}
      loop={loop}
      muted={muted}
      controls={controls}
      mimeType={mimeType}
    />
  );
}

function galleryGridClass(count: number): string {
  if (count <= 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-1 md:grid-cols-2";
  if (count === 3) return "grid-cols-1 md:grid-cols-3";
  return "grid-cols-1 sm:grid-cols-2";
}

/**
 * Generalized responsive video gallery (1 full width, 2 side-by-side, 3 side-by-side,
 * or 2x2 grid for 4+ items; always full width on mobile).
 */
export function VideoGallery({
  heading,
  border = false,
  items,
  children,
}: {
  heading?: string;
  border?: boolean;
  items?: readonly VideoGalleryItem[];
  children?: ReactNode;
}) {
  const nodes = items?.length
    ? items.map((item, idx) => <MdxVideo key={`${item.src}-${idx}`} {...item} />)
    : Children.toArray(children).filter(Boolean);

  if (nodes.length === 0) return null;

  const gridClass = galleryGridClass(nodes.length);

  if (border) {
    return (
      <section className="my-6 overflow-hidden border border-white/16 bg-[#080808] sm:my-8">
        {heading && (
          <header className="border-b border-white/16 bg-[#111] px-4 py-2.5 sm:px-5">
            <p className="m-0 text-xs font-semibold uppercase tracking-[.06em] text-[#ccc]">
              {heading}
            </p>
          </header>
        )}
        <VideoGalleryProvider>
          <div className={`grid gap-px bg-white/16 ${gridClass}`}>
            {nodes.map((node, idx) => (
              <div key={idx} className="bg-[#080808] p-3.5 sm:p-4">
                {node}
              </div>
            ))}
          </div>
        </VideoGalleryProvider>
      </section>
    );
  }

  return (
    <section className="my-6 sm:my-8">
      {heading && (
        <p className="m-0 mb-3 border-b border-white/12 pb-2 text-xs font-semibold uppercase tracking-[.06em] text-[#ccc]">
          {heading}
        </p>
      )}
      <VideoGalleryProvider>
        <div className={`grid gap-4 sm:gap-5 ${gridClass}`}>{nodes}</div>
      </VideoGalleryProvider>
    </section>
  );
}

/**
 * Strictly bounded animated GIF / animated WebP component (<= 750 KB).
 * Fails loudly in dev for heavy GIFs so they are converted to MP4/WebM with MdxVideo.
 */
export function MdxGif({
  src,
  alt,
  caption,
  aspect = "16/9",
}: {
  src: string;
  alt: string;
  caption?: string;
  aspect?: AspectPreset;
}) {
  if (!alt || !alt.trim()) {
    throw new Error(`[MdxGif] Missing descriptive \`alt\` text for "${src}".`);
  }

  assertMdxAsset(src, "gif");

  return (
    <figure className="my-6 sm:my-8">
      <div
        className="relative w-full overflow-hidden border border-white/16 bg-[#080808]"
        style={{ aspectRatio: ASPECT_CSS[aspect] ?? "16 / 9" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain"
        />
      </div>
      {caption && (
        <figcaption className="mt-2 text-[.72rem] tracking-[.06em] text-[#8a8a8a]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Guarded SVG diagram / illustration wrapper (<= 80 KB, no <script>, no huge base64 rasters).
 */
export function MdxSvg({
  src,
  alt,
  caption,
  invertOnDark = false,
  frame = true,
  maxWidth = "100%",
}: {
  src: string;
  alt: string;
  caption?: string;
  invertOnDark?: boolean;
  frame?: boolean;
  maxWidth?: string;
}) {
  if (!alt || !alt.trim()) {
    throw new Error(`[MdxSvg] Missing descriptive \`alt\` text for "${src}".`);
  }

  assertMdxAsset(src, "svg");

  return (
    <figure className="my-6 sm:my-8">
      <div
        className={
          frame
            ? "mx-auto overflow-hidden border border-white/16 bg-[#080808] p-4 sm:p-6"
            : "mx-auto overflow-hidden"
        }
        style={{ maxWidth }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={`mx-auto block h-auto w-full ${invertOnDark ? "invert" : ""}`}
        />
      </div>
      {caption && (
        <figcaption className="mt-2 text-[.72rem] tracking-[.06em] text-[#8a8a8a]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
