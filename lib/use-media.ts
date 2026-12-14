import { useSyncExternalStore } from "react";

/**
 * Subscribes to a media query. Returns `false` on the server and during
 * hydration, so markup that depends on it must be correct without it.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (listener) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", listener);
      return () => list.removeEventListener("change", listener);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
