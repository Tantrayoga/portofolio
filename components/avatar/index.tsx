"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { AvatarDefs } from "./parts/defs";
import { HairBack, HairFront } from "./parts/hair";
import { Ears, Face, Nose } from "./parts/face";
import { Brows, Eye } from "./parts/eyes";
import { Mouth, Torso } from "./parts/mouth";

/*
  Motion design.

  The avatar follows the real cursor, not discrete hover targets. Two things
  keep it reading as attention rather than a puppet on a string:

  1. Eyes lead, head follows. The pupil spring is much faster than the head
     spring, so a glance starts at the eyes and the head catches up.
  2. Nothing overshoots. Both springs sit at or past critical damping, so the
     head arrives and stops instead of wobbling.

  If the cursor goes still for a while it drifts back to an idle sway, so it
  never looks frozen mid-stare.

  Art direction follows the 3D reference: soft gradient shading rather than
  flat fills, swept hair with strand separation, warm brown almond eyes, and a
  black crew tee. It stays vector so the head can actually turn — a rendered
  image can't do that, and the turn is the whole interaction.
*/
const EYE_SPRING = { stiffness: 320, damping: 32, mass: 0.5 }; // zeta ~1.27
const HEAD_SPRING = { stiffness: 105, damping: 22, mass: 1.1 }; // zeta ~1.03
const MOOD_SPRING = { stiffness: 90, damping: 18, mass: 0.8 };

const IDLE_AFTER_MS = 2600;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export default function Avatar({ smiling = false }: { smiling?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const rawPupilX = useMotionValue(0);
  const rawPupilY = useMotionValue(0);
  const rawHeadX = useMotionValue(0);
  const rawHeadY = useMotionValue(0);
  const rawHeadRotate = useMotionValue(0);
  const rawMood = useMotionValue(0);
  const rawIdleAmp = useMotionValue(1);

  const pupilX = useSpring(rawPupilX, EYE_SPRING);
  const pupilY = useSpring(rawPupilY, EYE_SPRING);
  const headTurn = useSpring(rawHeadX, HEAD_SPRING);
  const headTilt = useSpring(rawHeadY, HEAD_SPRING);
  const headRotate = useSpring(rawHeadRotate, HEAD_SPRING);
  const mood = useSpring(rawMood, MOOD_SPRING);
  const idleAmp = useSpring(rawIdleAmp, MOOD_SPRING);

  const idleYaw = useMotionValue(0);
  const idlePitch = useMotionValue(0);
  const lastMove = useRef(0);

  useAnimationFrame((t) => {
    if (reduceMotion) return;
    const s = t / 1000;
    idleYaw.set(Math.sin(s / 3.7) * 2.6);
    idlePitch.set(Math.sin(s / 4.9 + 1.3) * 1.3);
    if (lastMove.current && performance.now() - lastMove.current > IDLE_AFTER_MS) {
      rawIdleAmp.set(1);
      rawPupilX.set(0);
      rawPupilY.set(0);
      rawHeadX.set(0);
      rawHeadY.set(0);
      rawHeadRotate.set(0);
    }
  });

  const headX = useTransform(
    [headTurn, idleYaw, idleAmp] as const,
    ([h, i, a]) => (h as number) + (i as number) * (a as number),
  );
  const headY = useTransform(
    [headTilt, idlePitch, idleAmp] as const,
    ([h, i, a]) => (h as number) + (i as number) * (a as number),
  );
  const headRotateFinal = useTransform(
    [headRotate, idleYaw, idleAmp] as const,
    ([r, i, a]) => (r as number) + (i as number) * (a as number) * 0.45,
  );

  const browLift = useTransform(mood, (v) => v * -2.4);
  const smileOpacity = mood;
  const neutralOpacity = useTransform(mood, (v) => 1 - v);
  const cheekOpacity = useTransform(mood, (v) => v * 0.55);
  // A real smile pushes the lower lid up — that squint is what sells it.
  const lidRise = useTransform(mood, (v) => v * -4.5);

  useEffect(() => {
    rawMood.set(smiling ? 1 : 0);
  }, [smiling, rawMood]);

  useEffect(() => {
    if (reduceMotion) return;

    // A pinned target (a hovered nav item) outranks the cursor, so the head
    // commits to it instead of drifting back as the pointer keeps moving.
    let pinned: { x: number; y: number } | null = null;

    const orient = (px: number, py: number, gain: number) => {
      const el = rootRef.current;
      if (!el) return;
      lastMove.current = performance.now();
      rawIdleAmp.set(0);

      const rect = el.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height * 0.4;

      const nx = clamp((px - originX) / (window.innerWidth * 0.42), -1, 1);
      const ny = clamp((py - originY) / (window.innerHeight * 0.5), -1, 1);

      rawPupilX.set(nx * 9 * gain);
      rawPupilY.set(ny * 6 * gain);
      rawHeadX.set(nx * 22 * gain);
      rawHeadY.set(ny * 14 * gain);
      rawHeadRotate.set(nx * 12 * gain);
    };

    const onMove = (e: PointerEvent) => {
      if (pinned) return;
      orient(e.clientX, e.clientY, 1);
    };

    const onLook = (e: Event) => {
      const point = (e as CustomEvent<{ x: number; y: number } | null>).detail;
      pinned = point;
      if (point) orient(point.x, point.y, 1.15);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("avatar:look", onLook);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("avatar:look", onLook);
    };
  }, [reduceMotion, rawPupilX, rawPupilY, rawHeadX, rawHeadY, rawHeadRotate, rawIdleAmp]);

  const blink = reduceMotion ? undefined : "blink 6.4s ease-in-out infinite";

  return (
    <div ref={rootRef} className="h-full w-full select-none">
      <svg
        viewBox="0 0 400 480"
        className="h-full w-full"
        role="img"
        aria-label="Illustrated avatar of Ariel"
      >
        <AvatarDefs />

        {/* torso — slow breathing loop */}
        <g
          style={{
            animation: reduceMotion ? undefined : "breathe 5.8s ease-in-out infinite",
            transformOrigin: "200px 480px",
          }}
        >
          <Torso />
        </g>

        {/* head — follows the cursor */}
        <motion.g style={{ x: headX, y: headY, rotate: headRotateFinal }}>
          <HairBack />
          <Ears />
          <Face />

          {/* smile deepens the blush the face already carries */}
          <motion.g style={{ opacity: cheekOpacity }}>
            <ellipse cx="150" cy="238" rx="20" ry="12" fill="#dd7f68" opacity="0.45" />
            <ellipse cx="250" cy="238" rx="20" ry="12" fill="#dd7f68" opacity="0.45" />
          </motion.g>

          <HairFront />
          <Brows lift={browLift} />

          <Eye
            cx={166}
            clipId="av-eyeL"
            pupilX={pupilX}
            pupilY={pupilY}
            lidRise={lidRise}
            blink={blink}
          />
          <Eye
            cx={234}
            clipId="av-eyeR"
            pupilX={pupilX}
            pupilY={pupilY}
            lidRise={lidRise}
            blink={blink}
          />

          <Nose />
          <Mouth neutral={neutralOpacity} smile={smileOpacity} />
        </motion.g>
      </svg>
    </div>
  );
}
