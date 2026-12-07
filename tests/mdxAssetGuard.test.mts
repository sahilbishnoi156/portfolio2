import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MDX_ASSET_LIMITS, assertMdxAsset } from "../src/lib/mdxAssetGuard.ts";

describe("mdxAssetGuard", () => {
  it("exposes clear size limits and allowed formats per media kind", () => {
    assert.equal(MDX_ASSET_LIMITS.image.maxBytes, 500 * 1024);
    assert.equal(MDX_ASSET_LIMITS.video.maxBytes, 4 * 1024 * 1024);
    assert.equal(MDX_ASSET_LIMITS.gif.maxBytes, 750 * 1024);
    assert.equal(MDX_ASSET_LIMITS.svg.maxBytes, 80 * 1024);
  });

  it("rejects mismatched extensions and missing local files with actionable errors", () => {
    assert.throws(
      () => assertMdxAsset("/articles/demo.gif", "image"),
      /Unsupported extension "\.gif"/,
    );
    assert.throws(
      () => assertMdxAsset("/articles/demo.mp4", "gif"),
      /Unsupported extension "\.mp4"/,
    );
    assert.throws(
      () => assertMdxAsset("/articles/does-not-exist.avif", "image"),
      /Asset not found at "public\/articles\/does-not-exist\.avif"/,
    );
    assert.throws(
      () => assertMdxAsset("relative/path.png", "image"),
      /must start with "\/"/,
    );
  });

  it("validates existing optimized portfolio assets cleanly", () => {
    const hero = assertMdxAsset("/hero-image.avif", "image");
    assert.equal(hero.isExternal, false);
    assert.equal(hero.ext, ".avif");
    assert.ok((hero.bytes ?? 0) > 0);
  });
});
