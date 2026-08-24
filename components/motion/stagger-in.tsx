"use client";

import { useEffect, useRef, useState } from "react";
import { CSS_EASE, DUR, STAGGER, prefersReducedMotion } from "@/lib/motion";

/*
  Section entrance choreography.

  Direct children enter in sequence — heading, then body, then supporting
  elements — rather than the whole block appearing at once. Fires at 15% into
  the viewport, not at the very edge, so the motion happens where the reader is
  actually looking.

  Visible by default and only armed for content below the fold, so the markup
  is complete without JS and nothing above the fold flashes.
*/
export default function StaggerIn({
  children,
  className,
  step = STAGGER.group,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  step?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const belowFold = el.getBoundingClientRect().top > window.innerHeight * 0.85;
    if (!belowFold) {
      setArmed(true);
      setShown(true);
      return;
    }
    setArmed(true);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hidden = armed && !shown;
  const items = Array.isArray(children) ? children : [children];

  return (
    <div ref={ref} className={className}>
      {items.map((child, i) => (
        <div
          key={i}
          className="will-change-transform"
          style={{
            opacity: hidden ? 0 : 1,
            transform: hidden ? "translateY(20px)" : "none",
            transition: armed
              ? `opacity ${DUR.base}s ${CSS_EASE.enter} ${delay + i * step}s, transform ${DUR.base}s ${CSS_EASE.enter} ${delay + i * step}s`
              : undefined,
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
