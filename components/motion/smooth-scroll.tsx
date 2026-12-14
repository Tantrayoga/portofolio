"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isTouch } from "@/lib/motion";
import { useReducedMotionPref } from "@/lib/prefs";
import { scrollBus } from "@/lib/scroll-bus";

/*
  Lenis eases wheel input, and GSAP's ticker drives Lenis, so ScrollTrigger's
  scrubbed timelines stay in lockstep with the eased position. Running them off
  separate loops is what makes scroll-driven motion feel loose.

  This is deliberately not scroll-jacking. The page still scrolls the real
  document with the real scrollbar; keyboard, scrollbar drag, anchor jumps and
  touch are untouched, and wheel distance is 1:1 with native. Lenis only
  interpolates the wheel's steps. It is off entirely on touch devices and
  whenever motion is reduced, and switches off the moment the toggle is used.
*/
gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  const reduced = useReducedMotionPref();

  useEffect(() => {
    if (reduced || isTouch()) return;

    const lenis = new Lenis({
      // A short, light ease: enough to keep scrubbed timelines smooth without
      // changing how far or how long a flick of the wheel travels.
      lerp: 0.14,
      wheelMultiplier: 1,
      smoothWheel: true,
      syncTouch: false,
    });

    scrollBus.lenisActive = true;
    lenis.on("scroll", (instance: Lenis) => {
      scrollBus.velocity = instance.velocity;
      ScrollTrigger.update();
    });

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      scrollBus.lenisActive = false;
      scrollBus.velocity = 0;
    };
  }, [reduced]);

  return null;
}
