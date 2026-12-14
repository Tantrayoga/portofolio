"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "@/lib/toast";
import { useReducedMotionPref } from "@/lib/prefs";

/*
  The live region is always in the DOM and only its content changes, which is
  what makes screen readers announce a toast reliably.
*/
export default function Toaster() {
  const toast = useToast();
  const reduced = useReducedMotionPref();

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4"
    >
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            initial={reduced ? false : { opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="t-num flex items-center gap-2.5 rounded-full border border-rule bg-ink px-4 py-2.5 text-sm text-paper shadow-lg"
          >
            <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 8.5 3.2 3L13 4.5" />
            </svg>
            {toast.message}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
