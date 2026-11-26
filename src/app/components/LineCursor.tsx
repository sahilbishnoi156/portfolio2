"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { AudioWaveform, useMusic } from "./MusicExperience";

const STEP_MS = 1000 / 60; // fixed physics step: same feel on any refresh rate
const MAX_STEPS = 5;
const NODE_COUNT = 24;
const INTERACTIVE =
  'a,button,[role="button"],summary,input,select,textarea,label,[data-cursor="hover"]';

function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * All nodes of all lines live in flat typed arrays (index = line * count + node),
 * so stepping and drawing allocate nothing.
 */
class Trail {
  readonly lines: number;
  readonly count: number;
  settled = true;
  minX = 0;
  minY = 0;
  maxX = 0;
  maxY = 0;

  private x: Float32Array;
  private y: Float32Array;
  private vx: Float32Array;
  private vy: Float32Array;
  private springs: Float32Array;
  private px: Float32Array;
  private py: Float32Array;

  constructor(lines: number, count: number) {
    this.lines = lines;
    this.count = count;
    const total = lines * count;
    this.x = new Float32Array(total);
    this.y = new Float32Array(total);
    this.vx = new Float32Array(total);
    this.vy = new Float32Array(total);
    this.px = new Float32Array(count);
    this.py = new Float32Array(count);
    this.springs = new Float32Array(lines);
    for (let l = 0; l < lines; l += 1) this.springs[l] = 0.34 + l * 0.002;
  }

  reset(x: number, y: number) {
    this.x.fill(x);
    this.y.fill(y);
    this.vx.fill(0);
    this.vy.fill(0);
    this.settled = true;
  }

  /** Radial ripple: tail nodes get kicked harder than the head. */
  burst(strength = 34) {
    const { lines, count, vx, vy } = this;
    for (let l = 0; l < lines; l += 1) {
      const angle = (l / lines) * Math.PI * 2;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      for (let i = 0; i < count; i += 1) {
        const k = i / (count - 1);
        vx[l * count + i] += dx * strength * k;
        vy[l * count + i] += dy * strength * k;
      }
    }
    this.settled = false;
  }

  step(tx: number, ty: number) {
    const { lines, count, x, y, vx, vy, springs } = this;
    let err = 0;
    for (let l = 0; l < lines; l += 1) {
      const base = l * count;
      let spring = springs[l];
      for (let i = 0; i < count; i += 1) {
        const n = base + i;
        if (i === 0) {
          vx[n] += (tx - x[n]) * spring;
          vy[n] += (ty - y[n]) * spring;
        } else {
          const p = n - 1;
          vx[n] += (x[p] - x[n]) * spring + vx[p] * 0.1;
          vy[n] += (y[p] - y[n]) * spring + vy[p] * 0.1;
        }
        vx[n] *= 0.5;
        vy[n] *= 0.5;
        x[n] += vx[n];
        y[n] += vy[n];
        spring *= 0.95;

        const e = Math.abs(x[n] - tx) + Math.abs(y[n] - ty) + Math.abs(vx[n]) + Math.abs(vy[n]);
        if (e > err) err = e;
      }
    }
    this.settled = err < 0.15;
  }

  resetBounds() {
    this.minX = Infinity;
    this.minY = Infinity;
    this.maxX = -Infinity;
    this.maxY = -Infinity;
  }

  drawLine(
    ctx: CanvasRenderingContext2D,
    line: number,
    waveform: boolean,
    time: number,
    amplitude: number,
    frequency: number,
  ) {
    const { count, x, y, px, py } = this;
    const base = line * count;
    const last = count - 1;

    for (let i = 0; i < count; i += 1) {
      let X = x[base + i];
      let Y = y[base + i];

      if (waveform) {
        const p = base + (i > 0 ? i - 1 : 0);
        const n = base + (i < last ? i + 1 : last);
        const tx = x[n] - x[p];
        const ty = y[n] - y[p];
        const len = Math.hypot(tx, ty);
        const nx = len > 0.001 ? -ty / len : 0;
        const ny = len > 0.001 ? tx / len : 1;
        const envelope = Math.sin((i / last) * Math.PI);
        const phase = i * frequency - time * 0.008 + line * 0.005;
        const offset = Math.sin(phase) * amplitude * envelope;
        X += nx * offset;
        Y += ny * offset;
      }

      px[i] = X;
      py[i] = Y;
      if (X < this.minX) this.minX = X;
      if (X > this.maxX) this.maxX = X;
      if (Y < this.minY) this.minY = Y;
      if (Y > this.maxY) this.maxY = Y;
    }

    ctx.beginPath();
    ctx.moveTo(px[0], py[0]);
    for (let i = 1; i < count - 2; i += 1) {
      ctx.quadraticCurveTo(px[i], py[i], (px[i] + px[i + 1]) * 0.5, (py[i] + py[i + 1]) * 0.5);
    }
    ctx.quadraticCurveTo(px[count - 2], py[count - 2], px[last], py[last]);
    ctx.stroke();
  }
}

export default function LineCursor() {
  const finePointer = useMediaQuery("(any-pointer: fine)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const wakeRef = useRef<() => void>(() => { });


  const { isPlaying, levelsRef } = useMusic();
  const isPlayingRef = useRef(isPlaying);

  // The waveform is time-animated, so a play/pause change must wake a sleeping loop.
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    wakeRef.current();
  }, [isPlaying]);

  useEffect(() => {
    if (!finePointer) return;
    const cursor = cursorRef.current;
    const badge = badgeRef.current;
    if (!cursor) return;

    const canvas = reducedMotion ? null : canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    const lineCount = (navigator.hardwareConcurrency ?? 8) <= 4 ? 18 : 28;
    const trail = ctx ? new Trail(lineCount, NODE_COUNT) : null;


    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let hasPointer = false;
    let present = 0; // 0..1 fade for entering/leaving the window
    let presenceTarget = 0;
    let emphasis = 0; // 0..1 over interactive elements
    let emphasisTarget = 0;
    let speed = 0; // px/s, decays when idle
    let lastMove = 0;

    let raf = 0;
    let last = 0;
    let acc = 0;
    let vw = document.documentElement.clientWidth;
    let prevBox: { x: number; y: number; w: number; h: number } | null = null;


    const resize = () => {
      if (!canvas || !ctx) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      canvas.width = Math.round(vw * ratio);
      canvas.height = Math.round(vh * ratio);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      prevBox = null;
    };

    const frame = (now: number) => {
      raf = 0;
      const elapsed = Math.max(0, Math.min(now - last, 100));
      last = now;
      const dt = elapsed / 1000;
      const k = (tau: number) => 1 - Math.exp(-dt / tau);

      // Fixed-step trail physics
      if (trail) {
        acc += elapsed;
        let steps = 0;
        while (acc >= STEP_MS && steps < MAX_STEPS) {
          trail.step(target.x, target.y);
          acc -= STEP_MS;
          steps += 1;
        }
        if (steps === MAX_STEPS) acc = 0;
      }

      // Time-based smoothing
      present += (presenceTarget - present) * k(0.12);
      emphasis += (emphasisTarget - emphasis) * k(0.1);
      speed *= Math.exp(-dt / 0.12);
      if (Math.abs(presenceTarget - present) < 0.01) present = presenceTarget;
      if (Math.abs(emphasisTarget - emphasis) < 0.01) emphasis = emphasisTarget;

      if (reducedMotion) {
        cur.x = target.x;
        cur.y = target.y;
      } else {
        cur.x += (target.x - cur.x) * k(0.05);
        cur.y += (target.y - cur.y) * k(0.05);
      }
      const cursorSettled = Math.abs(target.x - cur.x) < 0.2 && Math.abs(target.y - cur.y) < 0.2;
      if (cursorSettled) {
        cur.x = target.x;
        cur.y = target.y;
      }

      cursor.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) translate(-50%, -50%)`;
      cursor.style.opacity = String(present);

      if (ctx && trail) {
        // Clear only where we drew last frame
        if (prevBox) {
          ctx.clearRect(prevBox.x, prevBox.y, prevBox.w, prevBox.h);
          prevBox = null;
        }

        if (present > 0.01) {
          const beat = levelsRef.current[5];
          const waveform = isPlayingRef.current;
          const lineWidth = Math.max(1, vw * 0.0009) * (1 + emphasis * 0.7);
          const boost =
            (0.75 + Math.min(speed / 1500, 1) * 0.5 + emphasis * 0.35 + beat * 0.4) * present;

          trail.resetBounds();
          ctx.globalCompositeOperation = "lighter";
          ctx.lineWidth = lineWidth;
          for (let l = 0; l < trail.lines; l += 1) {
            const alpha = Math.max(0, 0.24 - l * 0.004) * boost;
            ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
            trail.drawLine(ctx, l, waveform, now, 26 + beat * 24, 0.9);
          }

          let maxWidth = lineWidth;
          

          const pad = maxWidth + 4;
          prevBox = {
            x: trail.minX - pad,
            y: trail.minY - pad,
            w: trail.maxX - trail.minX + pad * 2,
            h: trail.maxY - trail.minY + pad * 2,
          };
        }
      }

      // Keep running only while something is still moving
      const waveformActive = isPlayingRef.current && presenceTarget > 0;
      const busy =
        (trail ? !trail.settled : false) ||
        waveformActive ||
        !cursorSettled ||
        present !== presenceTarget ||
        emphasis !== emphasisTarget ||
        speed > 1;
      if (busy) raf = requestAnimationFrame(frame);
    };



    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const x = event.clientX;
      const y = event.clientY;
      const now = performance.now();

      if (!hasPointer || presenceTarget === 0) {
        // First appearance or re-entry: snap, don't streak across the screen
        cur.x = x;
        cur.y = y;
        trail?.reset(x, y);
        speed = 0;
        hasPointer = true;
      } else {
        const dtMs = Math.max(1, now - lastMove);
        const instant = (Math.hypot(x - target.x, y - target.y) / dtMs) * 1000;
        speed += (instant - speed) * 0.3;
      }

      lastMove = now;
      target.x = x;
      target.y = y;
      presenceTarget = 1;
      wake();
    };

    const onOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const hit = !!(event.target as Element | null)?.closest?.(INTERACTIVE);
      emphasisTarget = hit ? 1 : 0;
      if (badge && !reducedMotion) badge.style.transform = hit ? "scale(1.35)" : "scale(1)";
      wake();
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.button !== 0 || !trail) return;
      trail.burst();
      wake();
    };

    const hide = () => {
      presenceTarget = 0;
      emphasisTarget = 0;
      if (badge) badge.style.transform = "scale(1)";
      wake();
    };
    const onVisibility = () => {
      if (document.hidden) hide();
    };

    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    };

    resize();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      wakeRef.current = () => { };
      if (raf) cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [finePointer, reducedMotion, levelsRef]);

  // Touch-only devices get no custom cursor at all
  if (!finePointer) return null;

  return (
    <>
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed left-0 top-0 z-[999] mix-blend-difference"
          aria-hidden="true"
        />
      )}
      <div
        ref={cursorRef}
        className="waveform-cursor pointer-events-none fixed left-0 top-0 z-[1000] mix-blend-difference"
        style={{ opacity: 0 }}
        data-playing={isPlaying}
        aria-hidden="true"
      >
        <div
          ref={badgeRef}
          className="origin-center transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
        >
          <AudioWaveform isPlaying={isPlaying} />
        </div>
      </div>
    </>
  );
}