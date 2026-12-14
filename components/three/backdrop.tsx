"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useReducedMotionPref } from "@/lib/prefs";
import { useMediaQuery } from "@/lib/use-media";

/*
  Decides whether the WebGL backdrop exists at all. Three.js is only ever
  downloaded when every condition holds: a route that uses it, a viewport of
  768px or wider, motion not reduced, and the browser idle after first paint.
  On a phone or with reduced motion the chunk is never requested.

  It lives in the root layout, outside the page-transition wrapper, because a
  transformed ancestor would capture its `position: fixed`.
*/
const ScrollWireframe = dynamic(() => import("./scroll-wireframe"), { ssr: false });

const ROUTES = new Set(["/"]);

export default function Backdrop() {
  const pathname = usePathname();
  const reduced = useReducedMotionPref();
  const wide = useMediaQuery("(min-width: 768px)");
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    // Never compete with the first paint or with hydration for the main thread.
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => setIdle(true), 600);
    return () => window.clearTimeout(id);
  }, []);

  if (!idle || reduced || !wide || !ROUTES.has(pathname)) return null;
  return <ScrollWireframe />;
}
