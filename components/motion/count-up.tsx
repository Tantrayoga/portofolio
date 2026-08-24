"use client";

import { useEffect, useRef, useState } from "react";
import { DUR, prefersReducedMotion } from "@/lib/motion";

/*
  Counts a figure up when it scrolls into view. Parses the numeric core out of
  strings like "~4,000" or "3.84" so prefixes, separators and decimals survive
  intact, and always lands exactly on the real value.
*/
export default function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const match = value.match(/^(\D*)([\d,.]+)(\D*)$/);
    if (!match || prefersReducedMotion()) return;

    const [, prefix, numeric, suffix] = match;
    const decimals = numeric.includes(".") ? numeric.split(".")[1].length : 0;
    const grouped = numeric.includes(",");
    const target = Number(numeric.replace(/,/g, ""));
    if (!Number.isFinite(target)) return;

    const format = (n: number) => {
      const fixed = n.toFixed(decimals);
      const out = grouped
        ? Number(fixed).toLocaleString("en-US", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })
        : fixed;
      return `${prefix}${out}${suffix}`;
    };

    // Deferred: painting the zero synchronously inside the effect trips the
    // compiler's set-state-in-effect rule.
    const seed = requestAnimationFrame(() => setDisplay(format(0)));

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();

        const ms = DUR.slow * 1000;
        const start = performance.now();
        let raf = 0;

        const step = (now: number) => {
          const t = Math.min(1, (now - start) / ms);
          // expo.out — matches the entrance curve used everywhere else.
          const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          setDisplay(format(target * eased));
          if (t < 1) raf = requestAnimationFrame(step);
          else setDisplay(value); // land exactly on the real figure
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.1 },
    );

    io.observe(el);
    return () => {
      cancelAnimationFrame(seed);
      io.disconnect();
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
