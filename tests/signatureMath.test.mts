import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  SIGNATURE_VIEWBOX_WIDTH,
  SIGNATURE_VIEWBOX_HEIGHT,
  SIGNATURE_ASPECT_RATIO,
  clamp01,
  easeInOutCubic,
  lerp,
  computeIntroRect,
  interpolateRect,
  computeSignatureTransform,
  computeScrollProgress,
} from "../src/lib/signatureMath.ts";

describe("signatureMath utilities", () => {
  it("keeps viewBox aspect ratio consistent", () => {
    assert.equal(SIGNATURE_VIEWBOX_WIDTH, 560);
    assert.equal(SIGNATURE_VIEWBOX_HEIGHT, 180);
    assert.ok(Math.abs(SIGNATURE_ASPECT_RATIO - 560 / 180) < 1e-9);
  });

  it("clamps values and handles NaN cleanly", () => {
    assert.equal(clamp01(-1), 0);
    assert.equal(clamp01(2), 1);
    assert.equal(clamp01(0.45), 0.45);
    assert.equal(clamp01(Number.NaN), 0);
  });

  it("computes symmetric easing and interpolation", () => {
    assert.equal(easeInOutCubic(0), 0);
    assert.equal(easeInOutCubic(0.5), 0.5);
    assert.equal(easeInOutCubic(1), 1);
    assert.equal(lerp(10, 20, 0.25), 12.5);
  });

  it("centers intro rect on desktop, tablet, and mobile viewports", () => {
    for (const [w, h] of [
      [1440, 900],
      [768, 1024],
      [375, 667],
    ]) {
      const rect = computeIntroRect(w, h);
      assert.ok(rect.width > 0 && rect.width <= w);
      assert.ok(rect.height > 0 && rect.height <= h);
      assert.ok(Math.abs(rect.left + rect.width / 2 - w / 2) < 1e-6);
      assert.ok(Math.abs(rect.top + rect.height / 2 - h / 2) < 1e-6);
      assert.ok(Math.abs(rect.width / rect.height - SIGNATURE_ASPECT_RATIO) < 1e-6);
    }
  });

  it("interpolates rectangles and computes compositor-only transforms", () => {
    const from = { left: 100, top: 200, width: 560, height: 180 };
    const to = { left: 20, top: 10, width: 140, height: 45 };
    const mid = interpolateRect(from, to, 0.5);
    assert.deepEqual(mid, { left: 60, top: 105, width: 350, height: 112.5 });

    const transform = computeSignatureTransform(560, to);
    assert.deepEqual(transform, { x: 20, y: 10, scale: 0.25 });
  });

  it("computes scroll progress safely across edge spans", () => {
    assert.equal(computeScrollProgress(0, 0, 200), 0);
    assert.equal(computeScrollProgress(100, 0, 200), 0.5);
    assert.equal(computeScrollProgress(300, 0, 200), 1);
    assert.equal(computeScrollProgress(50, 100, 100), 0);
    assert.equal(computeScrollProgress(100, 100, 100), 1);
  });
});
