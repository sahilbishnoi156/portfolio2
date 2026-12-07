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

    assert.match(html, /<main id="main-content">/);
    assert.doesNotMatch(html, /<main[^>]*inert=/);
    assert.doesNotMatch(html, /<header[^>]*inert=/);

    for (const expectedText of [
      "Sahil Poonia",
      "Based in Rajasthan, India",
      "Software and AI Engineer",
      "Open to software engineering roles",
      "NLargecorp",
      "LiDAR",
      "Amazon",
      "Software Development Engineer Intern",
      "Wissen Technology",
      "10+ REST APIs",
      "CSTR",
      "NRI Public School",
      "Socialise",
      "Express.js",
      "Google Search Console",
      "fan-out-on-write",
      "TypeScript",
      "Next.js",
      "contact@sahilpoonia.dev",
    ]) {
      assert.ok(html.includes(expectedText), `Expected SSR HTML to contain "${expectedText}"`);
    }

    assert.equal(html.includes("og-image.png"), false);
    const hasAboutPhoto = existsSync(join(root, "public", "about-photo.jpg"));
    assert.equal(html.includes("about-photo.jpg"), hasAboutPhoto);
    assert.ok(html.includes("/opengraph-image"));
    assert.ok(html.includes("<noscript>"));
    assert.match(
      html,
      /<link rel="alternate" type="application\/rss\+xml" href="[^"]*\/feed\.xml"/,
      "Expected homepage HTML to advertise the RSS feed for autodiscovery",
    );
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

  it("generates all static and MDX routes, TechArticle schema, DPDP privacy, RSS, robots, and sitemap", () => {
    for (const artifact of [
      "articles.html",
      "articles/react-tiling-workspace.html",
      "blueprints.html",
      "privacy.html",
      "_not-found.html",
      "robots.txt.body",
      "sitemap.xml.body",
    ]) {
      assert.ok(
        existsSync(join(nextServerApp, artifact)),
        `Expected built artifact .next/server/app/${artifact}`,
      );
    }

    // Verify TechArticle schema rendered on article page
    const articleHtml = readFileSync(
      join(nextServerApp, "articles", "react-tiling-workspace.html"),
      "utf8",
    );
    assert.ok(articleHtml.includes('"@type":"TechArticle"'));

    // Verify Blueprints empty state renders cleanly
    const bpHtml = readFileSync(join(nextServerApp, "blueprints.html"), "utf8");
    assert.ok(bpHtml.includes("Blueprints."));

    // Verify DPDP Privacy page
    const privacyHtml = readFileSync(join(nextServerApp, "privacy.html"), "utf8");
    assert.ok(privacyHtml.includes("contact@sahilpoonia.dev"));
    assert.ok(privacyHtml.includes("ip_hash"));

    // Verify robots.txt disallows /api/ and links sitemap
    const robots = readFileSync(join(nextServerApp, "robots.txt.body"), "utf8");
    assert.match(robots, /User-Agent: \*/i);
    assert.match(robots, /Disallow: \/api\//i);
    assert.match(robots, /Sitemap: https?:\/\/.+\/sitemap\.xml/i);

    // Verify sitemap.xml indexes static and MDX routes (and omits removed default articles/blueprints)
    const sitemap = readFileSync(join(nextServerApp, "sitemap.xml.body"), "utf8");
    for (const path of [
      "/articles",
      "/articles/react-tiling-workspace",
      "/blueprints",
      "/privacy",
    ]) {
      assert.ok(sitemap.includes(path), `Expected sitemap.xml to include ${path}`);
    }
    for (const removed of [
      "/articles/hybrid-feed-fanout",
      "/articles/spring-physics-explained",
      "/articles/introducing-react-tiling-workspace",
      "/blueprints/decentralized-clipboard",
    ]) {
      assert.equal(
        sitemap.includes(removed),
        false,
        `Did not expect sitemap.xml to include removed route ${removed}`,
      );
    }
  });
});
