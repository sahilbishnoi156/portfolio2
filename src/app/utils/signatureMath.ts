export interface AnchorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface TransformValues {
  x: number;
  y: number;
  scale: number;
}

/** Natural aspect ratio of the sahil signature SVG viewBox (560 x 180). */
export const SIGNATURE_VIEWBOX_WIDTH = 560;
export const SIGNATURE_VIEWBOX_HEIGHT = 180;
export const SIGNATURE_ASPECT_RATIO = SIGNATURE_VIEWBOX_WIDTH / SIGNATURE_VIEWBOX_HEIGHT;

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Computes a centered intro signature bounding box that fits desktop, tablet, and mobile.
 */
export function computeIntroRect(
  viewportWidth: number,
  viewportHeight: number
): AnchorRect {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);
  const horizontalMargin = Math.min(Math.max(20, Math.round(safeW * 0.06)), safeW * 0.08);
  const maxAvailableWidth = Math.max(1, safeW - horizontalMargin * 2);
  const targetWidth = Math.min(
    maxAvailableWidth,
    safeW * 0.84,
    safeH * 0.84 * SIGNATURE_ASPECT_RATIO,
    960,
  );
  const targetHeight = targetWidth / SIGNATURE_ASPECT_RATIO;

  return {
    left: (safeW - targetWidth) / 2,
    top: (safeH - targetHeight) / 2,
    width: targetWidth,
    height: targetHeight,
  };
}

/**
 * Linearly (or with an easing curve) interpolates between two anchor rectangles.
 */
export function interpolateRect(
  from: AnchorRect,
  to: AnchorRect,
  t: number
): AnchorRect {
  const clamped = clamp01(t);
  return {
    left: lerp(from.left, to.left, clamped),
    top: lerp(from.top, to.top, clamped),
    width: lerp(from.width, to.width, clamped),
    height: lerp(from.height, to.height, clamped),
  };
}

/**
 * Computes a compositor-only translate3d + uniform scale transform relative to
 * a base rendered width so the signature never animates layout properties.
 */
export function computeSignatureTransform(
  baseWidth: number,
  targetRect: AnchorRect
): TransformValues {
  const safeBase = Math.max(1, baseWidth);
  const scale = targetRect.width / safeBase;
  return {
    x: targetRect.left,
    y: targetRect.top,
    scale,
  };
}

/**
 * Computes normalized [0, 1] scroll progress for the continuous Hero -> Header glide.
 */
export function computeScrollProgress(
  scrollY: number,
  startY: number,
  endY: number
): number {
  const span = endY - startY;
  if (span <= 0) return scrollY >= startY ? 1 : 0;
  return clamp01((scrollY - startY) / span);
}
