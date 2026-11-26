import type { Project } from "@/types/portfolio";

export const PROJECTS: readonly Project[] = [
  {
    number: "01",
    name: "CSTR",
    type: "Linux command manager",
    technologies: ["C", "Linux", "Express.js", "Shell scripting"],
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
    number: "02",
    name: "NRI Public School",
    type: "School management platform",
    year: "2026",
    technologies: [
      "Next.js",
      "AWS S3",
      "MongoDB",
      "Google Search Console",
      "Google Analytics",
    ],
    highlights: [
      "Built and deployed a production-ready school management platform serving 600+ users, with a full-stack administrative dashboard and integrated Google Search Console and Google Analytics.",
      "Developed 18+ responsive pages with an end-to-end admission workflow; implemented technical SEO (sitemaps, robots.txt, canonical tags) and an infinite-scrolling masonry gallery backed by AWS S3.",
    ],
    links: [{ label: "Live", href: "https://www.nripublicschool.edu.in" }],
  },
  {
    number: "03",
    name: "Socialise",
    type: "Social media platform",
    technologies: ["Next.js", "MongoDB", "Zustand", "Cloudinary"],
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
