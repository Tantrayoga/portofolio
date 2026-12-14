/**
 * Scroll velocity, shared between the smooth-scroll driver and anything that
 * reacts to it (the WebGL backdrop). A plain mutable object rather than React
 * state: it changes every frame and nothing should re-render because of it.
 */
export const scrollBus = {
  /** Pixels per frame, signed. Written by Lenis while it is running. */
  velocity: 0,
  /** False when Lenis is off, so readers know to measure scroll themselves. */
  lenisActive: false,
};
