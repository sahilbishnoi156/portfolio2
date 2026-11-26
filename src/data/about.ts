import type { Education, Experience } from "@/types/portfolio";

export const ABOUT_PHOTO = "/about-photo.jpg";

export const ABOUT_SUMMARY =
  "I'm Sahil, a full-stack developer from India. I work across interfaces, APIs, and databases, and recently interned as a software development engineer at Amazon. Off the keyboard, you'll find me on a skateboard or with a guitar.";

export const ABOUT_SUMMARY_TAIL = " I'm looking for an engineering team to join.";

export const OPEN_TO_ROLES = "Looking for a software engineering role";

export const EDUCATION: readonly Education[] = [
  {
    degree: "High School",
    field: "Non-Medical",
    institution: "K.R. Convent School",
    location: "Sangaria, India",
    period: "2021 - 2022",
  },
  {
    degree: "Bachelors of Engineering (B.E.)",
    field: "CSE",
    institution: "Chitkara University",
    location: "Punjab, India",
    period: "2022 - 2026",
  },
] as const;

export const EXPERIENCE: readonly Experience[] = [
  {
    company: "Amazon",
    role: "Software Development Engineer Intern",
    location: "Bengaluru, India",
    period: "Jan 2026 - Jun 2026",
    highlights: [
      "Designed LLDs and BRDs for Media Detail Pages across Android Auto (Kotlin) and Apple CarPlay (Swift), unblocking OEM integrations for partners.",
      "Reduced playback latency by 25% by optimizing local database caching, analyzing multithreaded playback flows, and minimizing GraphQL response payloads by optimizing the fragments and queries.",
      "Increased automated integration test coverage by 10%, Authored technical documentation and proposed native Two Factor Auth and Google Maps integration architectures for the Automotive platform.",
    ],
  },
  {
    company: "Wissen Technology",
    role: "Trainee Analyst Intern",
    location: "Bengaluru, India",
    period: "Oct 2025 - Dec 2025",
    highlights: [
      "Built an internal recruitment platform using Spring Boot and React to streamline resource request submission, resource allocation, and staffing workflows across clients, SPOCs, and HR teams.",
      "Owned the client request management module by developing 10+ REST APIs and 4+ React screens for request submission, status tracking, and resource management workflows within an Agile development team.",
    ],
  },
] as const;
