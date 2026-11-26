import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PROJECTS } from "../src/data/projects.ts";
import { TECH_CATEGORIES, TECH_TOOLS } from "../src/data/tech.ts";
import { EDUCATION, EXPERIENCE } from "../src/data/about.ts";
import {
  CONTACT_EMAIL,
  HERO_SOCIAL_LINKS,
  NAV_LINKS,
  RESUME_URL,
  SOCIAL_LINKS,
} from "../src/data/site.ts";
import { OUTSIDE_ACTIVITIES } from "../src/data/outside-work.ts";

describe("portfolio centralized data integrity", () => {
  it("keeps social links synchronized between hero and footer", () => {
    assert.equal(HERO_SOCIAL_LINKS.length, SOCIAL_LINKS.length);
    const heroHrefs = new Set(HERO_SOCIAL_LINKS.map((l) => l.href));
    const footerHrefs = new Set(SOCIAL_LINKS.map((l) => l.href));
    assert.deepEqual(heroHrefs, footerHrefs);
  });

  it("uses valid HTTPS URLs and contact metadata", () => {
    assert.match(CONTACT_EMAIL, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    assert.match(RESUME_URL, /^https:\/\//);
    for (const link of [...SOCIAL_LINKS, ...HERO_SOCIAL_LINKS]) {
      assert.match(link.href, /^https:\/\//);
    }
    for (const nav of NAV_LINKS) {
      assert.match(nav.href, /^\//);
    }
  });

  it("keeps unique project numbers and non-empty fields", () => {
    const numbers = new Set<string>();
    for (const project of PROJECTS) {
      assert.ok(project.name.trim().length > 0);
      assert.ok(project.type.trim().length > 0);
      if (project.year) assert.match(project.year, /^\d{4}$/);
      assert.ok(project.technologies.length > 0);
      assert.ok(project.highlights.length > 0);
      assert.ok(project.links.length > 0);
      for (const link of project.links) {
        assert.match(link.href, /^https:\/\//);
      }
      assert.equal(numbers.has(project.number), false);
      numbers.add(project.number);
    }
  });

  it("keeps unique tech tools mapped to declared categories", () => {
    const validCategories = new Set(TECH_CATEGORIES.filter((c) => c !== "All"));
    const names = new Set<string>();
    for (const tool of TECH_TOOLS) {
      assert.ok(validCategories.has(tool.category));
      assert.equal(names.has(tool.name), false, `Duplicate tool: ${tool.name}`);
      names.add(tool.name);
      assert.ok(tool.note.trim().length > 0);
    }
    assert.equal(TECH_TOOLS.length, 36);
  });

  it("contains complete education, experience, and activity records", () => {
    assert.ok(EDUCATION.length >= 2);
    assert.ok(EXPERIENCE.length >= 2);
    for (const exp of EXPERIENCE) {
      assert.ok(exp.highlights.length > 0);
    }
    assert.equal(OUTSIDE_ACTIVITIES.length, 4);
  });
});
