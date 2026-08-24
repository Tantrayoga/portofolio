"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MediaSlot from "./media-slot";
import { prefersReducedMotion } from "@/lib/motion";
import type { SequenceSlot } from "@/lib/media";

gsap.registerPlugin(ScrollTrigger);

/*
  Scroll-scrubbed frame sequence painted to canvas.

  A <video> element is deliberately not used: seeking one frame-accurately
  while scrubbing is unreliable across browsers. Frames are decoded up front
  and drawn to a canvas, with scroll progress mapped straight to a frame index.

  Until real frames are supplied this renders the slot placeholder at the exact
  same aspect ratio, so wiring them in later shifts nothing. Under reduced
  motion it paints a single representative frame and never scrubs.
*/
export default function CanvasSequence({
  slot,
  className,
}: {
  slot: SequenceSlot;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (slot.frames.length === 0) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;

    let cancelled = false;
    const images: HTMLImageElement[] = [];
    const state = { frame: 0 };

    const draw = () => {
      const img = images[Math.round(state.frame)];
      if (!img?.complete) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth;
      const h = w / (slot.width / slot.height);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, w, h);
      ctx2d.drawImage(img, 0, 0, w, h);
    };

    // Decode every frame before scrubbing — a half-loaded sequence stutters.
    Promise.all(
      slot.frames.map(
        (src) =>
          new Promise<HTMLImageElement>((resolve) => {
            const img = new window.Image();
            img.src = src;
            img.onload = () => resolve(img);
            img.onerror = () => resolve(img);
          }),
      ),
    ).then((loaded) => {
      if (cancelled) return;
      images.push(...loaded);
      setReady(true);
      draw();
    });

    if (prefersReducedMotion()) {
      return () => {
        cancelled = true;
      };
    }

    const ctx = gsap.context(() => {
      gsap.to(state, {
        frame: slot.frames.length - 1,
        ease: "none",
        snap: "frame",
        scrollTrigger: {
          trigger: wrap,
          start: "top 80%",
          end: "bottom 20%",
          scrub: 1,
        },
        onUpdate: draw,
      });
    }, wrap);

    const onResize = () => draw();
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      ctx.revert();
      window.removeEventListener("resize", onResize);
    };
  }, [slot]);

  if (slot.frames.length === 0) {
    return <MediaSlot slot={slot} className={className} />;
  }

  return (
    <div
      ref={wrapRef}
      className={`relative overflow-hidden rounded-xl ${className ?? ""}`}
      style={{
        aspectRatio: slot.aspect.replace("/", " / "),
        backgroundColor: slot.tone ?? "var(--rule)",
      }}
      role="img"
      aria-label={slot.alt}
    >
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        style={{ opacity: ready ? 1 : 0, transition: "opacity 400ms" }}
      />
    </div>
  );
}
