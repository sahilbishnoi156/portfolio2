"use client";

import { useEffect, useRef } from "react";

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

  draw(context: CanvasRenderingContext2D) {
    const nodes = this.nodes;
    context.beginPath();
    context.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i < nodes.length - 2; i += 1) {
      const current = nodes[i];
      const next = nodes[i + 1];
      context.quadraticCurveTo(
        current.x,
        current.y,
        (current.x + next.x) * 0.5,
        (current.y + next.y) * 0.5,
      );
    }
    const penultimate = nodes[nodes.length - 2];
    const last = nodes[nodes.length - 1];
    context.quadraticCurveTo(penultimate.x, penultimate.y, last.x, last.y);
    context.stroke();
  }
}

export default function LineCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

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
      canvas.width = viewportWidth * ratio;
      canvas.height = window.innerHeight * ratio;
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

      lines.forEach((line, index) => {
        line.update(target);
        context.strokeStyle = `rgba(255,255,255,${0.24 - index * 0.004})`;
        line.draw(context);
      });
      frame = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", move);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", move);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[999] h-screen w-screen mix-blend-screen" aria-hidden="true" />;
}
