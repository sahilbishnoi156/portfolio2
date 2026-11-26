"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

const SPRING_CONFIG = { stiffness: 350, damping: 14, mass: 0.5 } as const;

export default function Magnetic({
  children,
  className = "",
  strength = 0.25,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const boundsRef = useRef<DOMRect | null>(null);
  const shouldReduceMotion = useReducedMotionPreference();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRING_CONFIG);
  const springY = useSpring(y, SPRING_CONFIG);

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (!ref.current || shouldReduceMotion || event.pointerType !== "mouse") return;
    boundsRef.current = ref.current.getBoundingClientRect();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!ref.current || shouldReduceMotion || event.pointerType !== "mouse") return;
    const bounds = boundsRef.current ?? ref.current.getBoundingClientRect();
    boundsRef.current = bounds;
    const middleX = event.clientX - (bounds.left + bounds.width / 2);
    const middleY = event.clientY - (bounds.top + bounds.height / 2);
    x.set(middleX * strength);
    y.set(middleY * strength);
  };

  const reset = () => {
    boundsRef.current = null;
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={`relative inline-block ${className}`}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      style={shouldReduceMotion ? undefined : { x: springX, y: springY }}
    >
      {children}
    </motion.div>
  );
}
