"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const subscribe = () => () => {};

/*
  Renders into <body>. Overlays need this because the page-transition wrapper
  animates a transform, and a transformed ancestor becomes the containing block
  for `position: fixed` — an overlay left in place would be positioned against
  the page rather than the viewport.
*/
export default function Portal({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? createPortal(children, document.body) : null;
}
