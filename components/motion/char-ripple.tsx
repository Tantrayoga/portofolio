"use client";

import { useMemo } from "react";
import { motion, stagger, useAnimate } from "framer-motion";
import { DUR, SPRING, STAGGER, isTouch, prefersReducedMotion } from "@/lib/motion";

/*
  Per-character ripple.

  Each character is its own span. On enter they lift with a small stagger so
  the word ripples rather than moving as a block, on a spring with slight
  overshoot. On exit they return in the same order on a softer, longer ease —
  snappy in, gentle out.

  useAnimate drives it so the motion is interruptible: hovering out and back
  mid-flight blends from the current values instead of restarting or snapping.
*/
export default function CharRipple({
  text,
  className,
  onHoverChange,
}: {
  text: string;
  className?: string;
  onHoverChange?: (hovering: boolean) => void;
}) {
  const [scope, animate] = useAnimate();
  const chars = useMemo(() => Array.from(text), [text]);

  const run = (hovering: boolean) => {
    onHoverChange?.(hovering);
    if (prefersReducedMotion() || isTouch()) return;

    animate(
      "span[data-char]",
      { y: hovering ? -5 : 0 },
      hovering
        ? {
            type: "spring",
            ...SPRING.lift,
            delay: stagger(STAGGER.chars),
          }
        : {
            // Snappy in, gentle out: same order, softer curve, longer.
            duration: DUR.microSlow,
            ease: [0.65, 0, 0.35, 1],
            delay: stagger(STAGGER.chars),
          },
    );
  };

  return (
    <span
      ref={scope}
      className={`inline-flex ${className ?? ""}`}
      onPointerEnter={() => run(true)}
      onPointerLeave={() => run(false)}
      onFocus={() => run(true)}
      onBlur={() => run(false)}
    >
      {chars.map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          data-char
          className="inline-block will-change-transform"
          style={char === " " ? { width: "0.32em" } : undefined}
        >
          {char === " " ? " " : char}
        </motion.span>
      ))}
    </span>
  );
}
