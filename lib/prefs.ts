/**
 * Visitor preferences: colour theme and motion.
 *
 * The DOM is the store. An inline script in the root layout applies the saved
 * values to <html> before first paint, so there is no flash, and everything
 * after that reads the same two attributes. Components subscribe through
 * `useSyncExternalStore`, which is what lets a toggle take effect everywhere
 * immediately without a context provider wrapping the tree.
 */
import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./motion";
import { MOTION_KEY, THEME_KEY } from "./prefs-script";

export type Theme = "light" | "dark";
export type MotionPref = "system" | "reduced" | "full";

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", listener);
  };
}

function save(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private mode or storage disabled: the choice still applies to this page.
  }
}

/* --- Theme --------------------------------------------------------------- */

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  save(THEME_KEY, theme);
  emit();
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => "light");
}

/* --- Motion -------------------------------------------------------------- */

export function getMotionPref(): MotionPref {
  const value = document.documentElement.dataset.motion;
  return value === "reduced" || value === "full" ? value : "system";
}

export function setMotionPref(pref: MotionPref) {
  if (pref === "system") delete document.documentElement.dataset.motion;
  else document.documentElement.dataset.motion = pref;
  save(MOTION_KEY, pref === "system" ? null : pref);
  emit();
}

/** Flips the effective setting and records it as an explicit choice. */
export function toggleReducedMotion(): boolean {
  const next = !prefersReducedMotion();
  setMotionPref(next ? "reduced" : "full");
  return next;
}

/** True when motion should be reduced, by explicit choice or by OS setting. */
export function useReducedMotionPref(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}
