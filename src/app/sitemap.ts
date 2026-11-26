import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";
import { getAllArticles, getAllBlueprints } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles();
  const blueprints = getAllBlueprints();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date("2026-11-26"),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/articles`,
      lastModified: new Date("2026-11-26"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/blueprints`,
      lastModified: new Date("2026-11-26"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date("2026-11-26"),
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}`,
    lastModified: article.date ? new Date(`${article.date}T00:00:00Z`) : new Date("2026-11-26"),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const blueprintRoutes: MetadataRoute.Sitemap = blueprints.map((bp) => ({
    url: `${SITE_URL}/blueprints/${bp.slug}`,
    lastModified: bp.date ? new Date(`${bp.date}T00:00:00Z`) : new Date("2026-11-26"),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...articleRoutes, ...blueprintRoutes];
}
