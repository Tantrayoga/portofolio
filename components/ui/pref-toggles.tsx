"use client";

import { toggleReducedMotion, toggleTheme, useReducedMotionPref, useTheme } from "@/lib/prefs";
import { toast } from "@/lib/toast";
import { MoonIcon, MotionIcon, SearchIcon, SunIcon } from "./icons";

/* 36px controls: comfortably over the 24px minimum target size (WCAG 2.5.8). */
const control =
  "inline-flex h-9 min-w-9 items-center justify-center gap-2 rounded-full border border-rule bg-card px-2.5 text-sm text-graphite transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent";

export function openCommandPalette() {
  window.dispatchEvent(new Event("palette:open"));
}

export function SearchTrigger({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openCommandPalette}
      aria-label="Search — open the command palette"
      aria-keyshortcuts="Meta+K Control+K"
      className={`${control} px-3 ${className ?? ""}`}
    >
      <SearchIcon />
      <span className="hidden sm:inline">Search</span>
      <kbd className="t-num rounded border border-rule px-1.5 text-[0.6875rem] leading-5 text-graphite">
        ⌘K
      </kbd>
    </button>
  );
}

export function ThemeToggle() {
  const dark = useTheme() === "dark";
  return (
    <button
      type="button"
      onClick={() => toast(toggleTheme() === "dark" ? "Dark theme on" : "Light theme on")}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className={control}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

/*
  The second layer of motion safety: an explicit switch on the page, on top of
  the OS setting. It turns off the WebGL backdrop, smooth scroll, pinned
  scrubbing and the avatar's idle loop straight away.
*/
export function MotionToggle() {
  const reduced = useReducedMotionPref();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={reduced}
      aria-label="Reduced motion"
      onClick={() => toast(toggleReducedMotion() ? "Reduced motion on" : "Reduced motion off")}
      className={`${control} ${reduced ? "border-accent text-accent" : ""}`}
    >
      <MotionIcon />
      <span className="t-num hidden text-xs xl:inline">
        Reduced motion: {reduced ? "On" : "Off"}
      </span>
    </button>
  );
}
