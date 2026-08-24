"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";

/*
  Lenis drives scroll, and GSAP's ticker drives Lenis, so ScrollTrigger's
  scrubbed timelines stay in lockstep with the smoothed position. Running them
  off separate loops is what makes scroll-driven motion feel loose.

  Disabled entirely under reduced motion: native scroll, no scrub.
*/
gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 4), // power4.out, matching EASE.enterSoft
      smoothWheel: true,
      // Touch keeps native scrolling — smoothing it fights the platform.
      syncTouch: false,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
