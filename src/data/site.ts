import type { NavLink, SocialLink } from "@/types/portfolio";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://sahilpoonia.dev";

export const SITE_NAME = "Sahil Poonia";
export const SITE_TITLE = "Sahil Poonia | Software & AI Engineer";
export const SITE_DESCRIPTION =
  "Sahil Poonia is a Software and AI Engineer based in Rajasthan, India. Former Amazon SDE building scalable software, AI-enabled products, and physical AI systems.";

export const CONTACT_EMAIL = "contact@sahilpoonia.dev";
export const RESUME_URL =
  "https://drive.google.com/uc?export=download&id=1S0CW7B-gdtEskTtUwHtRT_-R2OBvfCh7";

export const NAV_LINKS: readonly NavLink[] = [
  { label: "Blueprints", href: "/blueprints" },
  { label: "Articles", href: "/articles" },
] as const;

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    platform: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sahil-poonia",
  },
  {
    platform: "github",
    label: "GitHub",
    href: "https://github.com/sahilbishnoi156/",
  },
  {
    platform: "x",
    label: "Twitter / X",
    href: "https://x.com/sahilbishnoi__",
  },
  {
    platform: "leetcode",
    label: "LeetCode",
    href: "https://leetcode.com/u/sahilpoonia170/",
  },
] as const;

export const HERO_SOCIAL_LINKS: readonly SocialLink[] = [
  {
    platform: "github",
    label: "GitHub",
    href: "https://github.com/sahilbishnoi156/",
  },
  {
    platform: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sahil-poonia",
  },
  {
    platform: "x",
    label: "Twitter / X",
    href: "https://x.com/sahilbishnoi__",
  },
  {
    platform: "leetcode",
    label: "LeetCode",
    href: "https://leetcode.com/u/sahilpoonia170/",
  },
] as const;
