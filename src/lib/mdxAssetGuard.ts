import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";

export type MdxAssetKind = "image" | "video" | "gif" | "svg";

export interface AssetRule {
  readonly maxBytes: number;
  readonly allowedExtensions: readonly string[];
  readonly hint: string;
}

export const MDX_ASSET_LIMITS: Readonly<Record<MdxAssetKind, AssetRule>> = {
  image: {
    maxBytes: 500 * 1024, // 500 KB hard ceiling (target <= 250 KB AVIF/WebP)
    allowedExtensions: [".avif", ".webp", ".png", ".jpg", ".jpeg"],
    hint: "Convert to AVIF or WebP and resize cleanly (e.g. `ffmpeg -i input.png -c:v libaom-av1 -still-picture 1 out.avif` or squoosh.app).",
  },
  video: {
    maxBytes: 4 * 1024 * 1024, // 4 MB max
    allowedExtensions: [".mp4", ".webm"],
    hint: "Compress with H.264/VP9 & strip audio if silent: `ffmpeg -i in.mp4 -vcodec libx264 -crf 26 -vf scale=1280:-2 -movflags +faststart -an out.mp4`.",
  },
  gif: {
    maxBytes: 750 * 1024, // 750 KB strict max — larger loops must be MP4/WebM
    allowedExtensions: [".gif", ".webp"],
    hint: "Large GIFs hurt LCP/bandwidth. Convert to muted MP4/WebM and use <MdxVideo autoplay loop /> instead: `ffmpeg -i in.gif -movflags faststart -pix_fmt yuv420p out.mp4`.",
  },
  svg: {
    maxBytes: 80 * 1024, // 80 KB max — rejects bloated raster-embedded SVGs
    allowedExtensions: [".svg"],
    hint: "Optimize with SVGO (`npx svgo in.svg -o out.svg`) and remove embedded raster `data:image/` blobs.",
  },
};

const PUBLIC_DIR = resolve(process.cwd(), "public");

function formatKB(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * Validates local `/public` media assets referenced from MDX components.
 * Throws descriptive errors during development/build if a file is missing,
 * uses an unoptimized format (e.g. giant GIF in MdxImage), or exceeds byte limits.
 */
export function assertMdxAsset(
  src: string,
  kind: MdxAssetKind,
): { isExternal: boolean; bytes?: number; ext: string } {
  if (!src || typeof src !== "string") {
    throw new Error(`[MDX ${kind}] Missing required \`src\` prop.`);
  }

  const trimmed = src.trim();
  const isExternal = /^https?:\/\//i.test(trimmed);
  const cleanPath = trimmed.split(/[?#]/)[0];
  const ext = extname(cleanPath).toLowerCase();
  const rule = MDX_ASSET_LIMITS[kind];

  if (ext && !rule.allowedExtensions.includes(ext)) {
    throw new Error(
      `[MDX ${kind}] Unsupported extension "${ext}" for "${src}". Allowed: ${rule.allowedExtensions.join(", ")}. ${rule.hint}`,
    );
  }

  if (isExternal) {
    return { isExternal: true, ext };
  }

  if (!trimmed.startsWith("/")) {
    throw new Error(
      `[MDX ${kind}] Local asset path "${src}" must start with "/" (pointing inside public/, e.g. "/articles/demo.avif").`,
    );
  }

  const relPath = cleanPath.replace(/^\/+/, "");
  const fullPath = resolve(join(PUBLIC_DIR, relPath));

  if (!fullPath.startsWith(`${PUBLIC_DIR}${sep}`)) {
    throw new Error(`[MDX ${kind}] Invalid asset path outside public/: "${src}".`);
  }

  if (!existsSync(fullPath)) {
    throw new Error(
      `[MDX ${kind}] Asset not found at "public/${relPath}". Place the optimized file there before referencing "${src}".`,
    );
  }

  const stat = statSync(fullPath);
  if (!stat.isFile()) {
    throw new Error(`[MDX ${kind}] Path "public/${relPath}" is not a file.`);
  }

  if (stat.size > rule.maxBytes) {
    throw new Error(
      `[MDX ${kind}] Unoptimized asset "${src}" is ${formatKB(stat.size)} (limit: ${formatKB(rule.maxBytes)}). ${rule.hint}`,
    );
  }

  if (kind === "svg") {
    const svgSource = readFileSync(fullPath, "utf8");
    if (/<script[\s>]/i.test(svgSource)) {
      throw new Error(
        `[MDX svg] Unsafe <script> tag detected inside "${src}". Strip scripts before embedding.`,
      );
    }
    const embeddedImageMatch = svgSource.match(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/i);
    if (embeddedImageMatch && embeddedImageMatch[0].length > 10 * 1024) {
      throw new Error(
        `[MDX svg] "${src}" contains a large embedded raster image (${formatKB(embeddedImageMatch[0].length)}). Export as AVIF/WebP and use <MdxImage /> instead.`,
      );
    }
  }

  return { isExternal: false, bytes: stat.size, ext };
}
