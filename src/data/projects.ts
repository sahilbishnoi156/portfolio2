import type { Project } from "@/types/portfolio";

export const PROJECTS: readonly Project[] = [
  {
    number: "01",
    name: "NRI Public School",
    type: "School website",
    year: "2026",
  },
  {
    number: "02",
    name: "Enablerz",
    type: "Coaching platform",
    year: "2025",
  },
  {
    number: "03",
    name: "Pravli",
    type: "Restaurant management app",
    year: "2025",
  },
  {
    number: "04",
    name: "Drona",
    type: "Full-stack application",
    year: "2024",
  },
] as const;
