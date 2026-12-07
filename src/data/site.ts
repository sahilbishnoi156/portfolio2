import type { NavLink, SocialLink } from "@/types/portfolio";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://sahilpoonia.dev";

export const SITE_NAME = "Sahil Poonia";
export const SITE_TITLE = "Sahil Poonia | Software & AI Engineer";
export const SITE_DESCRIPTION =
  "Sahil Poonia is a Software and AI Engineer based in Rajasthan, India. Former Amazon SDE building scalable software, AI-enabled products, and physical AI systems.";

export const RSS_FEED_PATH = "/feed.xml";

/**
 * RSS autodiscovery links. Page-level `alternates.canonical` replaces the
 * layout's `alternates` object, so every route that sets a canonical must
 * spread these back in or crawlers/readers lose the feed <link>.
 */
export const RSS_FEED_ALTERNATES = {
  "application/rss+xml": [
    {
      url: RSS_FEED_PATH,
      title: `${SITE_NAME} — Technical Articles`,
    },
  ],
};

export const CONTACT_EMAIL = "contact@sahilpoonia.dev";
export const RESUME_URL = "https://resume.sahilpoonia.dev";

export const NAV_LINKS: readonly NavLink[] = [
  { label: "Blueprints", href: "/blueprints" },
  { label: "Articles", href: "/articles" },
] as const;

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    platform: "linkedin",
    label: "LinkedIn",
    href: "https://linkedin.sahilpoonia.dev",
  },
  {
    platform: "github",
    label: "GitHub",
    href: "https://github.sahilpoonia.dev",
  },
  {
    platform: "x",
    label: "Twitter / X",
    href: "https://x.sahilpoonia.dev",
  },
  {
    platform: "leetcode",
    label: "LeetCode",
    href: "https://leetcode.sahilpoonia.dev",
  },
] as const;

export const HERO_SOCIAL_LINKS: readonly SocialLink[] = [
  {
    platform: "github",
    label: "GitHub",
    href: "https://github.sahilpoonia.dev",
  },
  {
    platform: "linkedin",
    label: "LinkedIn",
    href: "https://linkedin.sahilpoonia.dev",
  },
  {
    platform: "x",
    label: "Twitter / X",
    href: "https://x.sahilpoonia.dev",
  },
  {
    platform: "leetcode",
    label: "LeetCode",
    href: "https://leetcode.sahilpoonia.dev",
  },
] as const;
