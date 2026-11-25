"use client";

import { useEffect, useRef } from "react";
import { AudioWaveform, useMusic } from "./MusicExperience";

class TrailNode {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
}

class TrailLine {
  nodes: TrailNode[] = [];
  spring: number;

  constructor(target: { x: number; y: number }, count: number, index: number) {
    this.spring = 0.34 + index * 0.002;
    for (let i = 0; i < count; i += 1) {
      const node = new TrailNode();
      node.x = target.x;
      node.y = target.y;
      this.nodes.push(node);
    }
  }

  update(target: { x: number; y: number }) {
    let spring = this.spring;
    let node = this.nodes[0];
    node.vx += (target.x - node.x) * spring;
    node.vy += (target.y - node.y) * spring;

    for (let i = 0; i < this.nodes.length; i += 1) {
      node = this.nodes[i];
      if (i > 0) {
        const previous = this.nodes[i - 1];
        node.vx += (previous.x - node.x) * spring;
        node.vy += (previous.y - node.y) * spring;
        node.vx += previous.vx * 0.1;
        node.vy += previous.vy * 0.1;
      }
      node.vx *= 0.5;
      node.vy *= 0.5;
      node.x += node.vx;
      node.y += node.vy;
      spring *= 0.95;
    }
  }

  draw(
    context: CanvasRenderingContext2D,
    isWaveform: boolean,
    time: number,
    lineIndex: number,
    waveAmplitude = 26,
    waveFrequency = 0.9,
  ) {
    const nodes = this.nodes;
    const getPoint = (index: number) => {
      const node = nodes[index];
      if (!isWaveform) return { x: node.x, y: node.y };

      const previous = nodes[Math.max(0, index - 1)];
      const next = nodes[Math.min(nodes.length - 1, index + 1)];
      const tangentX = next.x - previous.x;
      const tangentY = next.y - previous.y;
      const tangentLength = Math.hypot(tangentX, tangentY);
      const normalX = tangentLength > 0.001 ? -tangentY / tangentLength : 0;
      const normalY = tangentLength > 0.001 ? tangentX / tangentLength : 1;
      const progress = index / (nodes.length - 1);
      const envelope = Math.sin(progress * Math.PI);
      const phase = index * waveFrequency - time * 0.008 + lineIndex * 0.005;
      const offset = Math.sin(phase) * waveAmplitude * envelope;

      return {
        x: node.x + normalX * offset,
        y: node.y + normalY * offset,
      };
    };

    const first = getPoint(0);
    context.beginPath();
    context.moveTo(first.x, first.y);
    for (let i = 1; i < nodes.length - 2; i += 1) {
      const current = getPoint(i);
      const next = getPoint(i + 1);
      context.quadraticCurveTo(
        current.x,
        current.y,
        (current.x + next.x) * 0.5,
        (current.y + next.y) * 0.5,
      );
    }
    const penultimate = getPoint(nodes.length - 2);
    const last = getPoint(nodes.length - 1);
    context.quadraticCurveTo(
      penultimate.x,
      penultimate.y,
      last.x,
      last.y,
    );
    context.stroke();
  }
}

export default function LineCursor() {
  const trailCanvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const { isPlaying } = useMusic();
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const trailCanvas = trailCanvasRef.current;
    if (!trailCanvas) return;
    const context = trailCanvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const target = {
      x: document.documentElement.clientWidth / 2,
      y: window.innerHeight / 2,
    };
    let lines: TrailLine[] = [];
    let frame = 0;
    let active = false;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      const viewportWidth = document.documentElement.clientWidth;
      trailCanvas.width = viewportWidth * ratio;
      trailCanvas.height = window.innerHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const move = (event: MouseEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!active) {
        active = true;
        lines = Array.from(
          { length: 28 },
          (_, index) => new TrailLine(target, 24, index),
        );
        draw();
      }
    };

    const draw = () => {
      context.clearRect(
        0,
        0,
        document.documentElement.clientWidth,
        window.innerHeight,
      );
      context.globalCompositeOperation = "lighter";
      context.lineWidth = Math.max(
        1,
        document.documentElement.clientWidth * 0.0009,
      );
      const isWaveform = isPlayingRef.current && !reducedMotion;
      const time = performance.now();

      lines.forEach((line, index) => {
        line.update(target);
        context.strokeStyle = `rgba(255,255,255,${0.24 - index * 0.004})`;
        line.draw(context, isWaveform, time, index);
      });
      if (isWaveform && lines.length > 0) {
        context.save();
        context.globalCompositeOperation = "source-over";
        context.strokeStyle = "rgba(255,255,255,0.88)";
        context.lineWidth = Math.max(
          1.5,
          document.documentElement.clientWidth * 0.0012,
        );
        context.lineCap = "round";
        context.lineJoin = "round";
        lines[lines.length - 1].draw(context, true, time, 0, 44, 1.05);
        context.restore();
      }
      frame = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", move);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", move);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const cursor = cursorRef.current;
    if (!cursor) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let hasPosition = false;
    let frame = 0;

    const applyPosition = (x: number, y: number) => {
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };

    const animatePosition = () => {
      currentX += (targetX - currentX) * 0.28;
      currentY += (targetY - currentY) * 0.28;
      applyPosition(currentX, currentY);

      if (
        Math.abs(targetX - currentX) < 0.2 &&
        Math.abs(targetY - currentY) < 0.2
      ) {
        currentX = targetX;
        currentY = targetY;
        applyPosition(currentX, currentY);
        frame = 0;
        return;
      }

      frame = window.requestAnimationFrame(animatePosition);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      targetX = event.clientX;
      targetY = event.clientY;
      cursor.style.opacity = "1";

      if (!hasPosition || reducedMotion) {
        currentX = targetX;
        currentY = targetY;
        hasPosition = true;
        applyPosition(currentX, currentY);
        return;
      }

      if (!frame) frame = window.requestAnimationFrame(animatePosition);
    };

    const hide = () => {
      cursor.style.opacity = "0";
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <canvas
        ref={trailCanvasRef}
        className="pointer-events-none fixed inset-0 z-[999] h-screen w-screen mix-blend-screen"
        aria-hidden="true"
      />
      <div
        ref={cursorRef}
        className="waveform-cursor pointer-events-none fixed left-0 top-0 z-[1000]"
        data-playing={isPlaying}
        aria-hidden="true"
      >
        <AudioWaveform isPlaying={isPlaying} />
      </div>
    </>
  );
}
