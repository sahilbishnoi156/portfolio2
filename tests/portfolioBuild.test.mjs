import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const nextServerApp = join(root, ".next", "server", "app");

describe("production build SEO, accessibility & SSR verification", () => {
  it("prerenders homepage with semantic content and without blocking SSR inert attributes", () => {
    const indexPath = join(nextServerApp, "index.html");
    assert.ok(existsSync(indexPath), "Expected .next/server/app/index.html to exist (run npm run build)");
    const html = readFileSync(indexPath, "utf8");

    // Main content and header must NOT carry inert="" in SSR HTML
    assert.match(html, /<main id="main-content">/);
    assert.doesNotMatch(html, /<main[^>]*inert=/);
    assert.doesNotMatch(html, /<header[^>]*inert=/);

    // Essential portfolio content is present in SSR HTML for crawlers and screen readers
    for (const expectedText of [
      "Sahil Poonia",
      "Based in Rajasthan, India",
      "full-stack developer",
      "Amazon",
      "Software Development Engineer Intern",
      "Wissen Technology",
      "10+ REST APIs", // even collapsed accordion panel text is in SSR HTML
      "NRI Public School",
      "Enablerz",
      "Pravli",
      "Drona",
      "TypeScript",
      "Next.js",
      "sahilpooniacorp@gmail.com",
    ]) {
      assert.ok(html.includes(expectedText), `Expected SSR HTML to contain "${expectedText}"`);
    }

    // No broken image placeholders referenced in SSR HTML
    assert.equal(html.includes("og-image.png"), false);
    assert.equal(html.includes("about-photo.jpg"), false);
    assert.ok(html.includes("/opengraph-image"));

    // Noscript safeguard is rendered
    assert.ok(html.includes("<noscript>"));
  });

  it("embeds valid JSON-LD structured data with Person, WebSite, and ProfilePage", () => {
    const html = readFileSync(join(nextServerApp, "index.html"), "utf8");
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(match, "Expected JSON-LD script block in homepage HTML");

    const parsed = JSON.parse(match[1]);
    assert.ok(Array.isArray(parsed["@graph"]), "Expected JSON-LD @graph array");

    const types = parsed["@graph"].map((node) => node["@type"]);
    assert.ok(types.includes("Person"));
    assert.ok(types.includes("WebSite"));
    assert.ok(types.includes("ProfilePage"));

    const person = parsed["@graph"].find((n) => n["@type"] === "Person");
    assert.equal(person.name, "Sahil Poonia");
    assert.ok(Array.isArray(person.sameAs) && person.sameAs.length >= 4);
    assert.ok(Array.isArray(person.knowsAbout) && person.knowsAbout.length >= 30);
  });

  it("generates all internal navigation routes, robots.txt, sitemap.xml, and OG images", () => {
    for (const artifact of [
      "blueprints.html",
      "articles.html",
      "articles/react-in-production.html",
      "_not-found.html",
      "robots.txt.body",
      "sitemap.xml.body",
    ]) {
      assert.ok(
        existsSync(join(nextServerApp, artifact)),
        `Expected built artifact .next/server/app/${artifact}`,
      );
    }

    const robots = readFileSync(join(nextServerApp, "robots.txt.body"), "utf8");
    assert.match(robots, /User-Agent: \*/i);
    assert.match(robots, /Sitemap: https?:\/\/.+\/sitemap\.xml/i);

    const sitemap = readFileSync(join(nextServerApp, "sitemap.xml.body"), "utf8");
    assert.match(sitemap, /<urlset/);
    assert.match(sitemap, /<loc>https?:\/\/[^<]+<\/loc>/);
  });
});
