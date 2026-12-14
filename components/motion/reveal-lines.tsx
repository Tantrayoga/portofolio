"use client";

import { useEffect, useRef, useState } from "react";
import { CSS_EASE, DUR, STAGGER, prefersReducedMotion } from "@/lib/motion";

/*
  Masked line reveal — the site's one heading motion.

  Each line sits in an overflow-hidden box and starts at translateY(100%), so
  the text rises out of nothing rather than fading in. Lines stagger by
  STAGGER.lines.

  Rendered visible by default and only armed on mount for content below the
  fold, so the markup is complete without JS and nothing above the fold
  flashes hidden then shown.
*/
export default function RevealLines({
  lines,
  className,
  lineClassName,
  as: Tag = "h2",
  delay = 0,
  id,
}: {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  delay?: number;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const belowFold = el.getBoundingClientRect().top > window.innerHeight * 0.85;
    if (!belowFold) {
      // Already on screen at load: play it, but don't hide first.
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

  return (
    <Tag ref={ref as never} id={id} className={className}>
      {lines.map((line, i) => (
        <span key={line + i} className="block overflow-hidden pb-[0.08em]">
          <span
            className={`block will-change-transform ${lineClassName ?? ""}`}
            style={{
              transform: hidden ? "translateY(100%)" : "translateY(0)",
              transition: armed
                ? `transform ${DUR.meaningful}s ${CSS_EASE.enter} ${delay + i * STAGGER.lines}s`
                : undefined,
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
