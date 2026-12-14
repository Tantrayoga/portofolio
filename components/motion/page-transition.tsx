"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { DUR } from "@/lib/motion";
import { useReducedMotionPref } from "@/lib/prefs";

const easeEnter = [0.16, 1, 0.3, 1] as const; // expo.out
const easeExit = [0.65, 0, 0.35, 1] as const; // power2.inOut

/*
  Route transitions on one timeline: the outgoing view lifts and fades while
  the incoming view rises in behind it, rather than a hard cut.

  `initial={false}` on the presence boundary means the very first render is
  never animated: the server HTML paints at full opacity, which protects LCP.
  Only transform and opacity animate, and under reduced motion the views swap
  with no animation at all.
*/
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotionPref();

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={pathname}
        className="flex min-h-dvh flex-col"
        initial={reduced ? false : { opacity: 0, y: 18 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: reduced
            ? { duration: 0 }
            : { duration: DUR.base, ease: easeEnter, delay: 0.06 },
        }}
        exit={
          reduced
            ? { opacity: 0, transition: { duration: 0 } }
            : { opacity: 0, y: -12, transition: { duration: DUR.micro, ease: easeExit } }
        }
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
