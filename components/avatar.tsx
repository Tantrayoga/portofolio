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

/*
  Motion design.

  The avatar follows the real cursor, not discrete hover targets. Two things
  keep it reading as attention rather than a puppet on a string:

  1. Eyes lead, head follows. The pupil spring is much faster than the head
     spring, so a glance starts at the eyes and the head catches up.
  2. Nothing overshoots. Both springs sit at or past critical damping, so the
     head arrives and stops instead of wobbling.

  If the cursor goes still for a while it drifts back to a idle sway, so it
  never looks frozen mid-stare.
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
    // Fall back to the idle sway once the cursor has been still a while.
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

  const browLift = useTransform(mood, (v) => v * -2.2);
  const smileOpacity = mood;
  const neutralOpacity = useTransform(mood, (v) => 1 - v);
  const cheekOpacity = useTransform(mood, (v) => v * 0.5);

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

      // Normalised per axis against the viewport, so the full range of the
      // head turn is reachable wherever the cursor is on screen.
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
      // A deliberate glance reaches a little further than idle cursor-following.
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
        <defs>
          <clipPath id="eyeL-clip">
            <ellipse cx="160" cy="200" rx="21" ry="15.5" />
          </clipPath>
          <clipPath id="eyeR-clip">
            <ellipse cx="240" cy="200" rx="21" ry="15.5" />
          </clipPath>
        </defs>

        {/* torso — slow breathing loop */}
        <g
          style={{
            animation: reduceMotion
              ? undefined
              : "breathe 5.8s ease-in-out infinite",
            transformOrigin: "200px 480px",
          }}
        >
          <path
            d="M 176 300 Q 200 322 224 300 L 226 352 Q 200 364 174 352 Z"
            fill="#c08355"
          />
          {/* taupe crew tee */}
          <path
            d="M 116 328 Q 200 302 284 328 Q 372 350 378 480 L 22 480 Q 28 350 116 328 Z"
            fill="#b9aa9c"
          />
          <path
            d="M 166 330 Q 200 360 234 330 Q 200 346 166 330 Z"
            fill="#a3947f"
          />
          {/* silver chain and cross */}
          <path
            d="M 178 340 Q 190 374 200 394"
            fill="none"
            stroke="#c9ced4"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M 222 340 Q 210 374 200 394"
            fill="none"
            stroke="#c9ced4"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <g transform="translate(200 406)">
            <rect x="-3" y="-11" width="6" height="23" rx="1.6" fill="#d3d8dd" />
            <rect x="-9.5" y="-4.5" width="19" height="6" rx="1.6" fill="#d3d8dd" />
          </g>
        </g>

        {/* head — follows the cursor */}
        <motion.g style={{ x: headX, y: headY, rotate: headRotateFinal }}>
          {/* hair, back mass — thick with real volume on top */}
          <path
            d="M 104 218 Q 88 116 144 80 Q 200 50 256 80 Q 312 116 296 218 Q 298 148 264 142 Q 258 92 200 92 Q 142 92 136 142 Q 102 148 104 218 Z"
            fill="#15100e"
          />

          <ellipse cx="120" cy="210" rx="12.5" ry="19" fill="#c08355" />
          <ellipse cx="280" cy="210" rx="12.5" ry="19" fill="#c08355" />

          {/* face */}
          <path
            d="M 200 104 Q 272 104 278 190 Q 282 244 258 276 Q 232 302 200 302 Q 168 302 142 276 Q 118 244 122 190 Q 128 104 200 104 Z"
            fill="#d9a074"
          />
          {/* soft jaw shading keeps it from reading flat */}
          <path
            d="M 144 256 Q 172 296 200 302 Q 228 296 256 256 Q 230 284 200 286 Q 170 284 144 256 Z"
            fill="#c08355"
            opacity="0.32"
          />

          {/* cheeks warm slightly with the smile */}
          <motion.g style={{ opacity: cheekOpacity }}>
            <ellipse cx="148" cy="240" rx="17" ry="10" fill="#c9724f" opacity="0.5" />
            <ellipse cx="252" cy="240" rx="17" ry="10" fill="#c9724f" opacity="0.5" />
          </motion.g>

          {/*
            Fringe: a few large, uneven locks sweeping across the forehead
            rather than repeated scallops — repeated identical curves read as a
            bowl cut, uneven ones read as hair.
          */}
          <path
            d="M 114 186 Q 104 104 172 80 Q 234 64 280 96 Q 308 116 302 198 Q 298 158 284 152 Q 256 126 226 150 Q 194 122 162 154 Q 138 144 126 168 Q 118 170 114 186 Z"
            fill="#15100e"
          />
          {/* loose locks on top for the messy texture */}
          <path d="M 148 98 Q 188 72 218 92 Q 188 84 164 106 Z" fill="#15100e" />
          <path d="M 212 88 Q 250 74 272 104 Q 244 88 224 102 Z" fill="#15100e" />
          <path d="M 176 74 Q 200 60 224 72 Q 200 70 188 82 Z" fill="#15100e" />

          {/* thick, fairly straight brows */}
          <motion.g style={{ y: browLift }}>
            <path
              d="M 136 172 Q 159 161 184 169"
              fill="none"
              stroke="#15100e"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M 216 169 Q 241 161 264 172"
              fill="none"
              stroke="#15100e"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </motion.g>

          {/* eyes */}
          <g>
            <ellipse cx="160" cy="200" rx="21" ry="15.5" fill="#ffffff" />
            <g clipPath="url(#eyeL-clip)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="160" cy="200" r="11" fill="#241a14" />
                <circle cx="163.6" cy="195.8" r="3" fill="#ffffff" />
              </motion.g>
              {/* lid: collapsed at rest, snaps shut on the blink */}
              <ellipse
                cx="160"
                cy="200"
                rx="22"
                ry="17"
                fill="#d9a074"
                style={{ animation: blink, transformOrigin: "160px 184px" }}
              />
            </g>
          </g>
          <g>
            <ellipse cx="240" cy="200" rx="21" ry="15.5" fill="#ffffff" />
            <g clipPath="url(#eyeR-clip)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="240" cy="200" r="11" fill="#241a14" />
                <circle cx="243.6" cy="195.8" r="3" fill="#ffffff" />
              </motion.g>
              <ellipse
                cx="240"
                cy="200"
                rx="22"
                ry="17"
                fill="#d9a074"
                style={{ animation: blink, transformOrigin: "240px 184px" }}
              />
            </g>
          </g>

          {/* small rounded nose */}
          <path
            d="M 198 220 Q 194 233 201 238 Q 206 240 210 235"
            fill="none"
            stroke="#b07a4d"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* mouth: neutral <-> smile crossfade */}
          <motion.path
            d="M 185 260 Q 200 264 215 260"
            fill="none"
            stroke="#8d4f3c"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ opacity: neutralOpacity }}
          />
          <motion.path
            d="M 180 256 Q 200 275 220 256"
            fill="none"
            stroke="#8d4f3c"
            strokeWidth="4.2"
            strokeLinecap="round"
            style={{ opacity: smileOpacity }}
          />
        </motion.g>
      </svg>
    </div>
  );
}
