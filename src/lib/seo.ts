import { PROJECTS } from "@/data/projects";
import {
  CONTACT_EMAIL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  SOCIAL_LINKS,
} from "@/data/site";
import { TECH_TOOLS } from "@/data/tech";

/**
 * Builds verified JSON-LD structured data graph for search engines and AI systems.
 * Only verifiable repository facts are included.
 */
export function buildPortfolioJsonLd() {
  const personId = `${SITE_URL}/#person`;
  const websiteId = `${SITE_URL}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: SITE_NAME,
        url: SITE_URL,
        image: `${SITE_URL}/opengraph-image`,
        jobTitle: "Software and AI Engineer",
        description: SITE_DESCRIPTION,
        email: `mailto:${CONTACT_EMAIL}`,
        nationality: {
          "@type": "Country",
          name: "India",
        },
        homeLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressRegion: "Rajasthan",
            addressCountry: "IN",
          },
        },
        sameAs: SOCIAL_LINKS.map((link) => link.href),
        knowsAbout: TECH_TOOLS.map((tool) => tool.name),
        alumniOf: [
          {
            "@type": "CollegeOrUniversity",
            name: "Chitkara University",
            address: {
              "@type": "PostalAddress",
              addressRegion: "Punjab",
              addressCountry: "IN",
            },
          },
          {
            "@type": "EducationalOrganization",
            name: "K.R. Convent School",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Sangaria",
              addressCountry: "IN",
            },
          },
        ],
        hasOccupation: {
          "@type": "Occupation",
          name: "Software and AI Engineer",
          skills: "JavaScript, TypeScript, React, Next.js, Node.js, C, Linux, AI, PostgreSQL, MongoDB, AWS, Docker",
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: `${SITE_NAME} — Portfolio`,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        author: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        name: SITE_TITLE,
        url: SITE_URL,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
        about: { "@id": personId },
        hasPart: PROJECTS.map((project) => ({
          "@type": "CreativeWork",
          name: project.name,
          description: project.highlights.join(" "),
          keywords: project.technologies.map((tech) => tech.name),
          ...(project.year ? { dateCreated: project.year } : {}),
          author: { "@id": personId },
        })),
      },
    ],
  };
}

/**
 * Serializes JSON-LD safely by escaping `<` to prevent script-tag injection.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
