"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CSS_EASE, DUR } from "@/lib/motion";

const easeEnter = [0.16, 1, 0.3, 1] as const; // expo.out
const easeExit = [0.65, 0, 0.35, 1] as const; // power2.inOut

/*
  Route transitions on one timeline: the outgoing view lifts and fades with
  intent while the incoming view rises in behind it, rather than a hard cut.
  `mode="popLayout"` keeps both in flow for the crossover.

  Only transform and opacity animate. Under reduced motion the variants
  collapse to a plain swap via the CSS below.
*/
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={pathname}
        className="flex min-h-dvh flex-col motion-reduce:!transform-none motion-reduce:!opacity-100"
        initial={{ opacity: 0, y: 18 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: DUR.base, ease: easeEnter, delay: 0.06 },
        }}
        exit={{
          opacity: 0,
          y: -12,
          transition: { duration: DUR.micro, ease: easeExit },
        }}
        style={{ willChange: "transform, opacity", ["--ease" as string]: CSS_EASE.enter }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
