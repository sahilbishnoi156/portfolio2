import { buildPortfolioJsonLd, serializeJsonLd } from "@/lib/seo";

/**
 * JSON-LD structured data for Sahil Poonia's portfolio.
 * Rendered server-side so search engines and AI systems receive verified entity metadata.
 */
export function StructuredData() {
  const payload = serializeJsonLd(buildPortfolioJsonLd());

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: payload }}
    />
  );
}
