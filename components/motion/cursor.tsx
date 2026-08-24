"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { SPRING, isTouch, prefersReducedMotion } from "@/lib/motion";

type Mode = "default" | "link" | "drag" | "view";

const LABEL: Record<Mode, string> = {
  default: "",
  link: "",
  drag: "drag",
  view: "view",
};

/*
  A small ring that follows the cursor and changes state over interactive
  elements: grows over links, becomes a drag affordance over the skills graph,
  shows "view" over expandable media.

  State comes from a `data-cursor` attribute on the hovered element, so
  components declare their own affordance instead of the cursor hard-coding
  selectors. Skipped entirely on touch and under reduced motion.
*/
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("default");
  const [visible, setVisible] = useState(false);
  // Deferred so the enable flag isn't set synchronously inside the effect.

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, SPRING.cursor);
  const y = useSpring(rawY, SPRING.cursor);

  useEffect(() => {
    if (prefersReducedMotion() || isTouch()) return;
    const raf = requestAnimationFrame(() => setEnabled(true));
    document.documentElement.classList.add("has-custom-cursor");

    const onMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const el = (e.target as Element)?.closest?.("[data-cursor], a, button");
      if (!el) return setMode("default");
      const declared = el.getAttribute("data-cursor") as Mode | null;
      setMode(declared ?? "link");
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [rawX, rawY]);

  if (!enabled) return null;

  const size = mode === "default" ? 16 : mode === "link" ? 44 : 62;
  const label = LABEL[mode];

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[60] flex items-center justify-center rounded-full mix-blend-multiply will-change-transform"
      style={{
        x,
        y,
        translateX: "-50%",
        translateY: "-50%",
        opacity: visible ? 1 : 0,
      }}
      animate={{
        width: size,
        height: size,
        backgroundColor:
          mode === "default" ? "var(--accent)" : "rgba(31,79,216,0.12)",
        borderWidth: mode === "default" ? 0 : 1,
      }}
      transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
    >
      <span
        className="absolute inset-0 rounded-full border border-accent/45"
        style={{ opacity: mode === "default" ? 0 : 1 }}
      />
      {label ? (
        <span className="t-meta relative text-accent" style={{ fontSize: 10 }}>
          {label}
        </span>
      ) : null}
    </motion.div>
  );
}
