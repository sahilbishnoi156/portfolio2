'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useRef, useState, type PointerEvent, type ReactNode } from 'react';

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export default function Magnetic({
  children,
  className = '',
  strength = 0.25,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const shouldReduceMotion = useReducedMotion();

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!ref.current || shouldReduceMotion || event.pointerType !== 'mouse') return;

    const bounds = ref.current.getBoundingClientRect();
    const middleX = event.clientX - (bounds.left + bounds.width / 2);
    const middleY = event.clientY - (bounds.top + bounds.height / 2);
    setPosition({ x: middleX * strength, y: middleY * strength });
  };

  const reset = () => setPosition({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      className={`relative inline-block ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      animate={{
        x: shouldReduceMotion ? 0 : position.x,
        y: shouldReduceMotion ? 0 : position.y,
      }}
      transition={{ type: 'spring', stiffness: 350, damping: 14, mass: 0.5 }}
    >
      {children}
    </motion.div>
  );
}
