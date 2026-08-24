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
          {/* Almond, not round. An ellipse reads as a cartoon; the flatter
              upper lid and tapered corners are what make it a face. */}
          <clipPath id="eyeL-clip">
            <path d="M 152 203 Q 170 188 188 203 Q 170 215 152 203 Z" />
          </clipPath>
          <clipPath id="eyeR-clip">
            <path d="M 212 203 Q 230 188 248 203 Q 230 215 212 203 Z" />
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
            d="M 178 294 Q 200 316 222 294 L 224 350 Q 200 362 176 350 Z"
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
          {/* hair, back mass — the hairline sits low, as in the reference */}
          <path
            d="M 118 216 Q 104 118 152 84 Q 200 58 250 84 Q 298 118 284 216 Q 288 152 258 148 Q 252 100 200 100 Q 148 100 144 148 Q 116 152 118 216 Z"
            fill="#15100e"
          />

          {/* ears — small and tucked, mostly covered */}
          <ellipse cx="126" cy="210" rx="11" ry="17" fill="#c08355" />
          <ellipse cx="274" cy="210" rx="11" ry="17" fill="#c08355" />

          {/* face — narrower cheeks, a jaw that actually has a corner */}
          <path
            d="M 200 106 Q 268 106 272 190 Q 275 238 256 270 Q 233 297 200 297 Q 167 297 144 270 Q 125 238 128 190 Q 132 106 200 106 Z"
            fill="#d59a6f"
          />
          <path
            d="M 142 252 Q 170 292 200 298 Q 230 292 258 252 Q 232 280 200 282 Q 168 280 142 252 Z"
            fill="#c08355"
            opacity="0.3"
          />

          <motion.g style={{ opacity: cheekOpacity }}>
            <ellipse cx="152" cy="240" rx="16" ry="9" fill="#c9724f" opacity="0.5" />
            <ellipse cx="248" cy="240" rx="16" ry="9" fill="#c9724f" opacity="0.5" />
          </motion.g>

          {/* fringe — falls low over the forehead with an uneven edge */}
          <path
            d="M 120 190 Q 110 108 168 84 Q 232 68 276 100 Q 300 120 292 196 Q 284 170 270 160 Q 256 182 244 152 Q 228 176 212 166 Q 196 150 180 162 Q 162 178 148 154 Q 132 172 120 190 Z"
            fill="#15100e"
          />
          {/* a lighter pass for strand separation — flat black reads as a wig */}
          <path
            d="M 152 116 Q 182 90 214 96 Q 186 102 164 126 Q 156 122 152 116 Z"
            fill="#2a211d"
          />
          <path
            d="M 224 94 Q 254 98 274 126 Q 252 108 228 104 Q 224 100 224 94 Z"
            fill="#2a211d"
          />
          <path
            d="M 186 88 Q 208 82 226 90 Q 206 90 192 98 Z"
            fill="#2a211d"
          />

          {/* brows — thick, fairly straight, and close to the eye */}
          <motion.g style={{ y: browLift }}>
            <path
              d="M 149 180 Q 170 171 191 178"
              fill="none"
              stroke="#15100e"
              strokeWidth="6.6"
              strokeLinecap="round"
            />
            <path
              d="M 209 178 Q 230 171 251 180"
              fill="none"
              stroke="#15100e"
              strokeWidth="6.6"
              strokeLinecap="round"
            />
          </motion.g>

          {/* eyes */}
          <g>
            <path d="M 152 203 Q 170 188 188 203 Q 170 215 152 203 Z" fill="#ffffff" />
            <g clipPath="url(#eyeL-clip)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="170" cy="203" r="8.4" fill="#241a14" />
                <circle cx="173" cy="199.6" r="2.4" fill="#ffffff" />
              </motion.g>
              <path
                d="M 150 205 Q 170 186 190 205 Q 170 196 150 205 Z"
                fill="#d59a6f"
                style={{ animation: blink, transformOrigin: "170px 190px" }}
              />
            </g>
            {/* upper lid — the low crease is a real feature of the face */}
            <path
              d="M 152 203 Q 170 188 188 203"
              fill="none"
              stroke="#3a2a20"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
          <g>
            <path d="M 212 203 Q 230 188 248 203 Q 230 215 212 203 Z" fill="#ffffff" />
            <g clipPath="url(#eyeR-clip)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="230" cy="203" r="8.4" fill="#241a14" />
                <circle cx="233" cy="199.6" r="2.4" fill="#ffffff" />
              </motion.g>
              <path
                d="M 210 205 Q 230 186 250 205 Q 230 196 210 205 Z"
                fill="#d59a6f"
                style={{ animation: blink, transformOrigin: "230px 190px" }}
              />
            </g>
            <path
              d="M 212 203 Q 230 188 248 203"
              fill="none"
              stroke="#3a2a20"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>

          {/* nose */}
          <path
            d="M 198 216 Q 194 231 201 236 Q 206 238 211 233"
            fill="none"
            stroke="#ad7549"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.6"
          />

          {/* mouth: neutral <-> smile crossfade */}
          <motion.path
            d="M 186 258 Q 200 262 214 258"
            fill="none"
            stroke="#8d4f3c"
            strokeWidth="3.8"
            strokeLinecap="round"
            style={{ opacity: neutralOpacity }}
          />
          <motion.path
            d="M 182 254 Q 200 272 218 254"
            fill="none"
            stroke="#8d4f3c"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ opacity: smileOpacity }}
          />
        </motion.g>
      </svg>
    </div>
  );
}
