import type { OutsideActivity } from "@/types/portfolio";

export const OUTSIDE_ACTIVITIES: readonly OutsideActivity[] = [
  { title: "Guitar", alt: "Sahil playing guitar" },
  { title: "Skateboarding", alt: "Sahil skateboarding", image: "/outside-work/skating.webp" },
  { title: "Electronics", alt: "Sahil working on electronics", image: "/outside-work/electronics.webp" },
  { title: "Running", alt: "Sahil running", image: "/outside-work/running.webp" },
] as const;
