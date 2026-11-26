import type { NavLink, SocialLink } from "@/types/portfolio";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://sahilpoonia.dev";

export const SITE_NAME = "Sahil Poonia";
export const SITE_TITLE = "Sahil Poonia — Full-Stack Developer";
export const SITE_DESCRIPTION =
  "Sahil Poonia is a full-stack developer based in Rajasthan, India, working with JavaScript, TypeScript, React, Next.js, and Node.js. Former Software Development Engineer Intern at Amazon, looking for a software engineering role.";

export const CONTACT_EMAIL = "sahilpooniacorp@gmail.com";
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
