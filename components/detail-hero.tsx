"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import MediaSlot from "./media/media-slot";
import { DUR, EASE, prefersReducedMotion } from "@/lib/motion";
import { readMorphOrigin } from "@/lib/morph";
import type { MediaSlot as Slot } from "@/lib/media";

/*
  The other half of the card -> detail morph.

  The projects list records the card image's rect the moment you click through.
  On arrival the hero measures its own rect, inverts the delta as a transform
  so it starts exactly where the card image was, and plays to zero. The result
  reads as the card's image growing into the hero rather than a cut.

  If there's no recorded origin — a direct link, a refresh, a back-button — the
  hero just reveals normally. Skipped under reduced motion.
*/
export default function DetailHero({ slug, slot }: { slug: string; slot: Slot }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const first = readMorphOrigin(slug);
    if (!first) return;

    const last = el.getBoundingClientRect();
    if (!last.width || !last.height) return;

    const dx = first.left - last.left;
    const dy = first.top - last.top;
    const sx = first.width / last.width;
    const sy = first.height / last.height;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { x: dx, y: dy, scaleX: sx, scaleY: sy, transformOrigin: "top left" },
        {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: DUR.slow,
          ease: EASE.enter,
          clearProps: "transform",
        },
      );
    }, el);

    return () => ctx.revert();
  }, [slug]);

  return (
    <div ref={ref} className="mt-12 will-change-transform">
      <MediaSlot slot={slot} priority reveal={false} rounded="rounded-2xl" />
    </div>
  );
}
