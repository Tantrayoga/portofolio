"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Avatar from "./avatar";
import Magnetic from "./motion/magnetic";
import RevealLines from "./motion/reveal-lines";
import { DUR, STAGGER, prefersReducedMotion } from "@/lib/motion";

const easeEnter = [0.16, 1, 0.3, 1] as const;

/*
  The 404 gets the avatar visibly looking for the missing page: it glances
  around the viewport on a slow loop, using the same `avatar:look` channel the
  nav hover uses. Finding the "take me home" link stops the search and makes
  it smile.
*/
export default function LostAvatar() {
  const [found, setFound] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion() || found) return;

    // Glance to a few far corners in turn — searching, not twitching.
    const spots = [
      { x: 0.12, y: 0.3 },
      { x: 0.88, y: 0.25 },
      { x: 0.5, y: 0.85 },
      { x: 0.85, y: 0.7 },
      { x: 0.15, y: 0.75 },
    ];
    let i = 0;
    const look = () => {
      const s = spots[i % spots.length];
      window.dispatchEvent(
        new CustomEvent("avatar:look", {
          detail: { x: window.innerWidth * s.x, y: window.innerHeight * s.y },
        }),
      );
      i += 1;
    };
    look();
    const id = window.setInterval(look, 1500);
    return () => {
      window.clearInterval(id);
      window.dispatchEvent(new CustomEvent("avatar:look", { detail: null }));
    };
  }, [found]);

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{
          opacity: 1,
          scale: 1,
          transition: { duration: DUR.meaningful, ease: easeEnter },
        }}
        className="h-32 w-32 sm:h-40 sm:w-40"
      >
        <Avatar smiling={found} />
      </motion.div>

      <div className="flex flex-col items-center gap-4">
        <p className="t-eyebrow">Error 404</p>
        <RevealLines
          as="h1"
          className="t-page"
          lines={["This page isn't", "where I left it."]}
        />
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: { duration: DUR.base, ease: easeEnter, delay: 0.3 },
          }}
          className="t-lead max-w-[42ch] text-balance"
        >
          {found
            ? "There we go. Let's get you back to something that exists."
            : "Give me a second — I'm fairly sure it was around here somewhere."}
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: DUR.base, ease: easeEnter, delay: 0.3 + STAGGER.group },
        }}
      >
        <Magnetic strength={7} radius={80}>
          <Link
            href="/"
            onMouseEnter={() => setFound(true)}
            onFocus={() => setFound(true)}
            onMouseLeave={() => setFound(false)}
            onBlur={() => setFound(false)}
            className="inline-block rounded-full bg-accent px-5 py-2.5 text-sm text-white transition-opacity duration-[var(--dur-micro)] hover:opacity-90"
          >
            Take me home
          </Link>
        </Magnetic>
      </motion.div>
    </div>
  );
}
