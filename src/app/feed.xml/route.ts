import { getAllArticles } from "@/lib/content";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/data/site";

function wrapCdata(value: string): string {
  return `<![CDATA[${value.replace(/\]\]>/g, "]]]]><![CDATA[>")}]]>`;
}

export async function GET() {
  const articles = getAllArticles();
  const feedUrl = `${SITE_URL}/feed.xml`;
  const lastBuildDate =
    articles.length > 0 && articles[0].date
      ? new Date(`${articles[0].date}T00:00:00Z`).toUTCString()
      : new Date("2026-11-26T00:00:00Z").toUTCString();

  const itemsXml = articles
    .map((article) => {
      const link = `${SITE_URL}/articles/${article.slug}`;
      const pubDate = article.date
        ? new Date(`${article.date}T00:00:00Z`).toUTCString()
        : lastBuildDate;

      return `    <item>
      <title>${wrapCdata(article.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${wrapCdata(article.description)}</description>
      <category>${wrapCdata(article.category)}</category>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${wrapCdata(`${SITE_NAME} — Technical Articles`)}</title>
    <link>${SITE_URL}</link>
    <description>${wrapCdata(SITE_DESCRIPTION)}</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
