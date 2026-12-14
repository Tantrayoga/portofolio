"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Avatar from "./avatar";
import Magnetic from "./motion/magnetic";
import { openCommandPalette } from "./ui/pref-toggles";
import { useReducedMotionPref } from "@/lib/prefs";

/*
  The 404 gets the avatar visibly looking for the missing page: one eyebrow
  up, eyes scanning left to right and back on a slow loop, through the same
  `avatar:look` channel the nav hover uses. Reaching for any of the ways out
  stops the search and makes it smile.
*/
const SCAN = [0.1, 0.32, 0.5, 0.68, 0.9, 0.68, 0.5, 0.32];

const pill =
  "inline-flex min-h-10 items-center gap-2 rounded-full border border-rule bg-card px-5 text-sm text-ink transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent";

export default function LostAvatar() {
  const [found, setFound] = useState(false);
  const reduced = useReducedMotionPref();

  useEffect(() => {
    if (reduced || found) return;

    let i = 0;
    const look = () => {
      window.dispatchEvent(
        new CustomEvent("avatar:look", {
          detail: { x: window.innerWidth * SCAN[i % SCAN.length], y: window.innerHeight * 0.42 },
        }),
      );
      i += 1;
    };
    look();
    const id = window.setInterval(look, 900);
    return () => {
      window.clearInterval(id);
      window.dispatchEvent(new CustomEvent("avatar:look", { detail: null }));
    };
  }, [found, reduced]);

  const reach = {
    onMouseEnter: () => setFound(true),
    onMouseLeave: () => setFound(false),
    onFocus: () => setFound(true),
    onBlur: () => setFound(false),
  };

  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <div className="aspect-square w-36 sm:w-44">
        <Avatar smiling={found} expression="puzzled" />
      </div>

      <div className="flex flex-col items-center gap-4">
        <p className="t-eyebrow">Error 404</p>
        <h1 className="t-page">
          This page isn&apos;t
          <br />
          where I left it.
        </h1>
        <p className="t-lead max-w-[42ch] text-balance" aria-live="polite">
          {found
            ? "There we go. Let's get you back to something that exists."
            : "Give me a second — I'm fairly sure it was around here somewhere."}
        </p>
      </div>

      <nav aria-label="Ways back" className="flex flex-wrap items-center justify-center gap-3">
        <Magnetic strength={6} radius={70}>
          <Link
            href="/"
            {...reach}
            className="inline-flex min-h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-on-accent transition-opacity duration-[var(--dur-micro)] hover:opacity-90"
          >
            Home
          </Link>
        </Magnetic>
        <Link href="/projects" {...reach} className={pill}>
          Projects
        </Link>
        <button type="button" onClick={openCommandPalette} {...reach} className={pill}>
          Search
          <kbd className="t-num rounded border border-rule px-1.5 text-[0.6875rem] leading-5 text-graphite">
            ⌘K
          </kbd>
        </button>
      </nav>
    </div>
  );
}
