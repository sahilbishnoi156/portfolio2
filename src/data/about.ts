import type { Education, Experience, FreelanceItem } from "@/types/portfolio";

export const ABOUT_PHOTO = "/about-photo.jpg";

export const NLARGECORP_URL = "https://nlargecorp.com";

export const RCCB_TOOLTIP =
  "For anyone just nodding along, an RCCB (Residual Current Circuit Breaker) detects current leaks and cuts power in milliseconds to prevent electrocution.";

export const ABOUT_SUMMARY =
  'I\'m mildly disappointed with myself for spending 9 months learning corporate jargon and 3 years freelancing (that part was fun). Somewhere between the two, I started NLargecorp with friends, who are excellent at saying "let\'s do it" while I do it. Occasionally, I experiment with electronics, sensors and physical AI, and wonder why Dad keeps showing up behind me :). Once spent countless hours building a LiDAR-based intrusion detector to detect someone approaching my room so I could switch to my study tab. Priorities.';

export const ABOUT_SUMMARY_TAIL = " How much does an RCCB cost, btw?";

export const OPEN_TO_ROLES = "Open to software engineering roles";

export const EDUCATION: readonly Education[] = [
  {
    degree: "High School (12th)",
    field: "Non-Medical",
    institution: "K.R. Convent School",
    location: "Sangaria, India",
    period: "2021 - 2022",
    grade: "84%",
  },
  {
    degree: "Bachelors of Engineering (B.E.)",
    field: "CSE",
    institution: "Chitkara University",
    location: "Punjab, India",
    period: "2022 - 2026",
    grade: "9.12 CGPA",
  },
] as const;

export const FREELANCE_TIMELINE = "3 yrs";

export const FREELANCE_EXPERIENCE: readonly FreelanceItem[] = [
  {
    period: "2022 - 2025",
    title: "Independent Full-Stack & Product Engineering",
    scope: "Remote · Client Delivery",
    highlights: [
      "Shipped production web platforms end-to-end with Next.js, Node.js, MongoDB, and AWS S3 — including a school management portal actively serving 600+ users.",
      "Owned client discovery, UI architecture, technical SEO (sitemaps, canonical tags, analytics), and production deployments across 18+ responsive screens.",
    ],
  },
] as const;

export const PROFESSIONAL_EXPERIENCE_TOTAL = "1 yr";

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
  {
    company: "DRDO RAC",
    role: "Software Engineering Intern - Recruitment & Assessment Centre - DRONA",
    location: "Hybrid",
    period: "Aug 2024 - Oct 2024",
    highlights: [
      "Built a full-stack Next.js platform and a Flutter mobile application for DRDO RAC, enabling secure workflows for scientists and interview board members.",
      "Owned the end-to-end development of the Next.js platform and NestJS backends, implementing reverse-proxy routing for DRDO RAC APIs, secure authentication, and 29 REST endpoints.",
      "Deployed the mobile platform across 8+ secured devices within an air-gapped environment by configuring Ubuntu, Docker, Nginx, networking, and local backend infrastructure.",
    ],
  },
] as const;
