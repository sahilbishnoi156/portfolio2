import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { assertMdxAsset } from "./mdxAssetGuard";
import { estimateReadingTime } from "./readingTime";

export type ArticleCategory = string;

export interface ArticleMeta {
  readonly slug: string;
  readonly title: string;
  readonly seoTitle?: string;
  readonly description: string;
  readonly date: string;
  readonly category: ArticleCategory;
  readonly readingTime: string;
  readonly tags: readonly string[];
  readonly featured: boolean;
  readonly cover?: string;
}

export interface Article extends ArticleMeta {
  readonly content: string;
}

export type BlueprintStatus =
  | "seeking-collaborator"
  | "stuck-point"
  | "in-progress"
  | "spec-complete"
  | "prototype-ready";

export type BlueprintDifficulty = "intermediate" | "advanced" | "experimental";

export interface BlueprintMeta {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly date: string;
  readonly status: BlueprintStatus;
  readonly difficulty: BlueprintDifficulty;
  readonly tech: readonly string[];
}

export interface Blueprint extends BlueprintMeta {
  readonly content: string;
}

const CONTENT_ROOT = join(process.cwd(), "content");
const ARTICLES_DIR = join(CONTENT_ROOT, "articles");
const BLUEPRINTS_DIR = join(CONTENT_ROOT, "blueprints");

function readMdxSlugs(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"))
    .map((file) => file.replace(/\.(mdx|md)$/, ""));
}

function resolveMdxPath(dir: string, slug: string): string | null {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const mdxPath = join(dir, `${slug}.mdx`);
  if (existsSync(mdxPath)) return mdxPath;
  const mdPath = join(dir, `${slug}.md`);
  if (existsSync(mdPath)) return mdPath;
  return null;
}

export function getArticleBySlug(slug: string): Article | null {
  const filePath = resolveMdxPath(ARTICLES_DIR, slug);
  if (!filePath) return null;

  const raw = readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const cover =
    typeof data.cover === "string" && data.cover.trim()
      ? data.cover.trim()
      : undefined;
  if (cover) {
    assertMdxAsset(cover, "image");
  }

  return {
    slug,
    title: String(data.title ?? slug),
    seoTitle:
      typeof data.seoTitle === "string" && data.seoTitle.trim()
        ? data.seoTitle.trim()
        : undefined,
    description: String(data.description ?? ""),
    date: String(data.date ?? ""),
    category:
      typeof data.category === "string" && data.category.trim()
        ? data.category.trim().toLowerCase()
        : "engineering",
    readingTime:
      typeof data.readingTime === "string" && data.readingTime.trim()
        ? data.readingTime.trim()
        : estimateReadingTime(content),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    featured: Boolean(data.featured),
    cover,
    content,
  };
}

export function getAllArticles(): ArticleMeta[] {
  return readMdxSlugs(ARTICLES_DIR)
    .map((slug) => getArticleBySlug(slug))
    .filter((article): article is Article => article !== null)
    .map(({ content: _content, ...meta }) => {
      void _content;
      return meta;
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getBlueprintBySlug(slug: string): Blueprint | null {
  const filePath = resolveMdxPath(BLUEPRINTS_DIR, slug);
  if (!filePath) return null;

  const raw = readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);

  return {
    slug,
    title: String(data.title ?? slug),
    summary: String(data.summary ?? ""),
    date: String(data.date ?? ""),
    status: (data.status as BlueprintStatus) ?? "in-progress",
    difficulty: (data.difficulty as BlueprintDifficulty) ?? "intermediate",
    tech: Array.isArray(data.tech) ? data.tech.map(String) : [],
    content,
  };
}

export function getAllBlueprints(): BlueprintMeta[] {
  return readMdxSlugs(BLUEPRINTS_DIR)
    .map((slug) => getBlueprintBySlug(slug))
    .filter((bp): bp is Blueprint => bp !== null)
    .map(({ content: _content, ...meta }) => {
      void _content;
      return meta;
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
