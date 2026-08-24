"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { DUR, EASE, prefersReducedMotion } from "@/lib/motion";
import { person } from "@/lib/content";

const MIN_HOLD_MS = 1200;

/*
  Preloader with a shared-element handoff, not a crossfade.

  The name is the element that persists. It sits large and centred while
  loading, then FLIPs into the header wordmark's slot: measure First (the
  centred position), measure Last (the header position), invert the delta as a
  transform, and play it to zero. The real wordmark stays hidden until the
  moving copy lands, so there's only ever one "Ariel" on screen.

  Held a minimum 1.2s even when everything is cached — otherwise the
  choreography is over before it registers.
*/
export default function Preloader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;

    if (prefersReducedMotion()) {
      root.classList.remove("preloading");
      if (overlayRef.current) overlayRef.current.style.display = "none";
      return;
    }

    root.classList.add("preloading");
    const started = performance.now();

    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((resolve) => {
        if (document.readyState === "complete") return resolve();
        window.addEventListener("load", () => resolve(), { once: true });
      }),
    ]);

    let ctx: gsap.Context | null = null;

    ready.then(() => {
      const wait = Math.max(0, MIN_HOLD_MS - (performance.now() - started));
      window.setTimeout(() => {
        const word = wordRef.current;
        const overlay = overlayRef.current;
        const target = document.querySelector<HTMLElement>("[data-flip='wordmark']");
        if (!word || !overlay) return finish();

        if (!target) {
          // No wordmark on this route — just lift the curtain.
          gsap.to(overlay, {
            autoAlpha: 0,
            duration: DUR.base,
            ease: EASE.exit,
            onComplete: finish,
          });
          return;
        }

        // FLIP: first, last, invert, play.
        const first = word.getBoundingClientRect();
        const last = target.getBoundingClientRect();
        const scale = last.height / first.height;
        const dx = last.left - first.left;
        const dy = last.top - first.top;

        ctx = gsap.context(() => {
          const tl = gsap.timeline({ onComplete: finish });
          tl.to(
            word,
            {
              x: dx,
              y: dy,
              scale,
              transformOrigin: "top left",
              duration: DUR.slow,
              ease: EASE.enter,
            },
            0,
          ).to(
            overlay,
            { backgroundColor: "rgba(246,247,249,0)", duration: DUR.meaningful, ease: EASE.exit },
            0.15,
          );
        });
      }, wait);
    });

    // Imperative rather than stateful: the overlay is a curtain, not UI, and
    // routing it through React state trips the compiler's effect rules.
    function finish() {
      root.classList.remove("preloading");
      const overlay = overlayRef.current;
      if (overlay) {
        overlay.style.display = "none";
        overlay.style.pointerEvents = "none";
      }
    }

    return () => {
      ctx?.revert();
      root.classList.remove("preloading");
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      aria-hidden
      className="fixed inset-0 z-[70] flex items-center justify-center bg-paper"
    >
      <span
        ref={wordRef}
        className="t-display inline-block will-change-transform"
        style={{ lineHeight: 1 }}
      >
        {person.firstName}
      </span>
    </div>
  );
}
