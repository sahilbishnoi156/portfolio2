import type { OutsideActivity } from "@/types/portfolio";

export const OUTSIDE_ACTIVITIES: readonly OutsideActivity[] = [
  { title: "Guitar", alt: "Sahil playing guitar" },
  { title: "Skateboarding", alt: "Sahil skateboarding" },
  { title: "Electronics", alt: "Sahil working on electronics" },
  { title: "Running", alt: "Sahil running" },
  { title: "Research", alt: "Sahil doing research" },
] as const;
