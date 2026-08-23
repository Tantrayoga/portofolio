"use client";

import { useEffect, useRef, useState } from "react";

/*
  Scroll reveal that degrades safely.

  The content renders visible by default, so it is present with no JavaScript
  and in the server HTML. On mount we only "arm" elements that are currently
  below the fold — anything already on screen is left alone, which avoids the
  flash you get from hiding then immediately re-showing it.

  Under prefers-reduced-motion nothing is ever armed.
*/
export default function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "figure";
}) {
  const ref = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Only animate what the reader hasn't reached yet.
    const belowFold = el.getBoundingClientRect().top > window.innerHeight * 0.85;
    if (!belowFold) return;
    setArmed(true);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hidden = armed && !shown;

  return (
    <Tag
      ref={ref as never}
      className={className}
      style={{
        opacity: hidden ? 0 : 1,
        transform: hidden ? "translateY(26px)" : "none",
        transition: armed
          ? `opacity 650ms cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 650ms cubic-bezier(0.22,1,0.36,1) ${delay}ms`
          : undefined,
      }}
    >
      {children}
    </Tag>
  );
}
