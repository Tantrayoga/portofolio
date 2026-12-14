"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { SPRING, isTouch, prefersReducedMotion } from "@/lib/motion";

/*
  Magnetic hover. The element leans toward the cursor as it approaches and
  springs back on exit. Capped at `strength` px — overdone magnetism reads as
  a gimmick, so the default is deliberately small.

  Only transform is animated. Skipped on touch and under reduced motion.
*/
export default function Magnetic({
  children,
  strength = 6,
  radius = 90,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  radius?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING.magnet);
  const y = useSpring(rawY, SPRING.magnet);

  useEffect(() => {
    if (isTouch()) return;
    const el = ref.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      // Checked per event, so the motion toggle takes effect immediately.
      if (prefersReducedMotion()) {
        rawX.set(0);
        rawY.set(0);
        return;
      }
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(r.width, r.height) / 2 + radius;

      if (dist > reach) {
        rawX.set(0);
        rawY.set(0);
        return;
      }
      // Falls off with distance, so the pull eases in rather than snapping on.
      const pull = (1 - dist / reach) * strength;
      rawX.set((dx / (dist || 1)) * pull);
      rawY.set((dy / (dist || 1)) * pull);
    };

    const onLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [rawX, rawY, strength, radius]);

  return (
    <motion.span
      ref={ref}
      style={{ x, y }}
      className={`inline-block will-change-transform ${className ?? ""}`}
    >
      {children}
    </motion.span>
  );
}
