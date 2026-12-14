/**
 * The motion system. Every animation on the site draws from these tokens —
 * nothing invents its own curve or duration.
 *
 * Entrances use expo/power4 out: fast off the mark, long settle. Exits are
 * softer and slightly longer, so things leave more gently than they arrive.
 * Nothing is linear and nothing uses a browser default.
 */

/** GSAP easing names. */
export const EASE = {
  /** Entrances — fast start, long tail. */
  enter: "expo.out",
  /** Slightly less extreme entrance, for smaller moves. */
  enterSoft: "power4.out",
  /** Exits — gentler than entrances. */
  exit: "power2.inOut",
  /** Scrubbed timelines and pointer-followers. */
  glide: "power2.out",
} as const;

/** The same curves as CSS cubic-beziers, for transitions and keyframes. */
export const CSS_EASE = {
  enter: "cubic-bezier(0.16, 1, 0.3, 1)", // expo.out
  enterSoft: "cubic-bezier(0.22, 1, 0.36, 1)", // power4.out
  exit: "cubic-bezier(0.65, 0, 0.35, 1)", // power2.inOut
  glide: "cubic-bezier(0.33, 1, 0.68, 1)", // power3.out
} as const;

/** Seconds. Micro-interactions stay under 0.4s; real moves get 0.6–1.2s. */
export const DUR = {
  micro: 0.24,
  microSlow: 0.36,
  base: 0.6,
  meaningful: 0.9,
  slow: 1.2,
} as const;

/** Stagger steps, in seconds. */
export const STAGGER = {
  /** Per-character ripple across a word. */
  chars: 0.025,
  /** Between lines of a masked heading reveal. */
  lines: 0.06,
  /** Between elements entering as a group. */
  group: 0.08,
} as const;

/** Springs for interruptible, velocity-aware motion (Framer Motion). */
export const SPRING = {
  /** Slight overshoot — nav characters lifting. */
  lift: { stiffness: 460, damping: 18, mass: 0.7 },
  /** Softer, longer return. */
  settle: { stiffness: 220, damping: 28, mass: 0.9 },
  /** Magnetic pull toward the cursor. */
  magnet: { stiffness: 260, damping: 22, mass: 0.6 },
  /** Custom cursor follow. */
  cursor: { stiffness: 700, damping: 42, mass: 0.45 },
} as const;

/** Trigger point for section entrances — 15% in, never at the very edge. */
export const VIEWPORT_START = "top 85%";

/**
 * Two layers of motion safety. The visitor's explicit choice on the page
 * (`data-motion` on <html>, set by the header toggle and the command palette)
 * wins in either direction; with no explicit choice, the OS setting decides.
 */
export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  const explicit = document.documentElement.dataset.motion;
  if (explicit === "reduced") return true;
  if (explicit === "full") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Coarse pointer — no cursor, no magnetism, no hover choreography. */
export function isTouch() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: none), (pointer: coarse)").matches;
}
