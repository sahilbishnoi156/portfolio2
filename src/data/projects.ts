import type { FeaturedWriting, Project } from "@/types/portfolio";

/**
 * Curated articles & blueprints shown beneath the Projects headline on the homepage.
 * Manage this list manually by adding or reordering entries pointing to `/articles/...` or `/blueprints/...`.
 */
export const FEATURED_WRITING: readonly FeaturedWriting[] = [
  {
    kind: "Article",
    title: "Touch support isn't mobile support. So I built a React tiling workspace",
    href: "/articles/introducing-react-tiling-workspace",
    meta: "Mon 7 Dec 2026",
  },
  {
    kind: "Article",
    title: "How & Why I Built react-tiling-workspace",
    href: "/articles/react-tiling-workspace",
    meta: "Tue 8 Dec 2026",
  },
] as const;

export const PROJECTS: readonly Project[] = [
  {
    number: "01",
    name: "react-tiling-workspace",
    type: "React tiling window manager",
    image: "/projects/rtw.webp",
    alt: "react-tiling-workspace homepage screenshot",
    year: "2026",
    technologies: [
      { name: "React", skill: "React" },
      { name: "TypeScript", skill: "TypeScript" },
      { name: "Tailwind CSS", skill: "Tailwind CSS" },
    ],
    highlights: [
      "Zero-dependency recursive split-tree window manager for React >= 18 with 4-level normalization guardrails and magnetic snap-folding.",
      "Transitions below 1024px into a single-pane layout with a GPU-composited liquid-morphing mobile bottom bar and miniature SVG layout blueprints.",
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/sahilbishnoi156/react-tiling-workspace",
      },
      {
        label: "Live",
        href: "https://products.nlargecorp.com/react-tiling-workspace",
      },
    ],
  },
  {
    number: "02",
    name: "CSTR",
    type: "Linux command manager",
    technologies: [
      { name: "C", skill: "C/C++" },
      { name: "Linux", skill: "Linux" },
      { name: "Express.js", skill: "Express.js" },
    ],
    highlights: [
      "Built a Linux command management tool in C with a companion web interface for organizing, searching, and executing shell commands using local persistence and cloud synchronization.",
      "Designed an offline-first architecture supporting 12 CLI operations, automated shell history import, and authenticated cloud synchronization through an Express.js backend.",
    ],
    links: [
      { label: "GitHub", href: "https://github.com/sahilbishnoi156/cstr" },
      { label: "Live", href: "https://cstr-cli.vercel.app/" },
    ],
  },
  {
    number: "03",
    name: "NRI Public School",
    type: "School management platform",
    year: "2026",
    technologies: [
      { name: "Next.js", skill: "Next.js" },
      { name: "AWS S3", skill: "AWS (S3, EC2)" },
      { name: "MongoDB", skill: "MongoDB" },
    ],
    highlights: [
      "Built and deployed a production-ready school management platform serving 600+ users, with a full-stack administrative dashboard and integrated Google Search Console and Google Analytics.",
      "Developed 18+ responsive pages with an end-to-end admission workflow; implemented technical SEO (sitemaps, robots.txt, canonical tags) and an infinite-scrolling masonry gallery backed by AWS S3.",
    ],
    links: [{ label: "Live", href: "https://www.nripublicschool.edu.in" }],
    image: "/projects/nri-public-school.png",
    alt: "NRI Public School website homepage screenshot",
  },
  {
    number: "04",
    name: "Socialise",
    type: "Social media platform",
    technologies: [
      { name: "Next.js", skill: "Next.js" },
      { name: "MongoDB", skill: "MongoDB" },
      { name: "OAuth", skill: "OAuth" },
    ],
    highlights: [
      "Built an Instagram-inspired platform supporting media sharing, OAuth authentication, geolocation-based user suggestions, and real-time social interactions.",
      "Implemented fan-out-on-write feed generation, optimistic UI updates, and skeleton loading.",
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/sahilbishnoi156/sufferer",
      },
      { label: "Live", href: "https://sufferer.vercel.app/welcome" },
    ],
  },
] as const;
