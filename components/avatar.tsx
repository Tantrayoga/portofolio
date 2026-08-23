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

export type HoverPoint = { x: number; y: number } | null;

/*
  Motion design — the point is that it reads as *attention*, not as a puppet.

  Two things make the difference:

  1. Eyes lead, head follows. The pupil spring is much faster than the head
     spring, so a glance starts at the eyes and the head catches up ~120ms
     later. That stagger is what real looking feels like.
  2. Nothing overshoots. Both springs sit at or just past critical damping
     (zeta >= 1), so the head arrives and stops rather than wobbling.
     An overshooting head is worse than no tracking at all.
*/
const EYE_SPRING = { stiffness: 300, damping: 30, mass: 0.5 }; // zeta ~1.22
const HEAD_SPRING = { stiffness: 110, damping: 22, mass: 1.1 }; // zeta ~1.00
const MOOD_SPRING = { stiffness: 90, damping: 18, mass: 0.8 };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function Avatar({ target }: { target: HoverPoint }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const rawPupilX = useMotionValue(0);
  const rawPupilY = useMotionValue(0);
  const rawHeadX = useMotionValue(0);
  const rawHeadY = useMotionValue(0);
  const rawHeadRotate = useMotionValue(0);
  const rawEngagement = useMotionValue(0);
  const rawIdleAmp = useMotionValue(1);

  const pupilX = useSpring(rawPupilX, EYE_SPRING);
  const pupilY = useSpring(rawPupilY, EYE_SPRING);
  const headTurn = useSpring(rawHeadX, HEAD_SPRING);
  const headTilt = useSpring(rawHeadY, HEAD_SPRING);
  const headRotate = useSpring(rawHeadRotate, HEAD_SPRING);
  const engagement = useSpring(rawEngagement, MOOD_SPRING);
  const idleAmp = useSpring(rawIdleAmp, MOOD_SPRING);

  // Idle drift: two slow, mutually prime sine waves so the loop never
  // visibly repeats. Amplitude falls to zero while a link is hovered.
  const idleYaw = useMotionValue(0);
  const idlePitch = useMotionValue(0);

  useAnimationFrame((t) => {
    if (reduceMotion) return;
    const s = t / 1000;
    idleYaw.set(Math.sin(s / 3.7) * 2.4);
    idlePitch.set(Math.sin(s / 4.9 + 1.3) * 1.2);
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

  const browLift = useTransform(engagement, (v) => v * -2);
  const smileOpacity = engagement;
  const neutralOpacity = useTransform(engagement, (v) => 1 - v);

  useEffect(() => {
    // The brief requires tracking to stop under reduced-motion. Framer's
    // transforms ignore the CSS media block, so bail out here instead.
    if (reduceMotion) return;

    const update = () => {
      const active = !!target;
      rawIdleAmp.set(active ? 0 : 1);
      rawEngagement.set(active ? 1 : 0);

      if (!active || !rootRef.current) {
        rawPupilX.set(0);
        rawPupilY.set(0);
        rawHeadX.set(0);
        rawHeadY.set(0);
        rawHeadRotate.set(0);
        return;
      }

      const rect = rootRef.current.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height * 0.38;
      const dx = target.x - originX;
      const dy = target.y - originY;

      // Deliberately not a unit vector. The destinations sit below and beside
      // the avatar, so a physically accurate angle would barely turn the head.
      // Normalising each axis independently exaggerates the horizontal, which
      // is what actually reads as "looking over at that one".
      const nx = clamp(dx / 220, -1, 1);
      const ny = clamp(dy / 280, -1, 1);

      rawPupilX.set(nx * 11);
      rawPupilY.set(ny * 6);
      rawHeadX.set(nx * 24);
      rawHeadY.set(ny * 15);
      rawHeadRotate.set(nx * 13);
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, reduceMotion]);

  const blink = reduceMotion
    ? undefined
    : "blink 6.2s ease-in-out infinite";

  return (
    <div ref={rootRef} className="w-full h-full select-none">
      <svg
        viewBox="0 0 400 480"
        className="w-full h-full overflow-visible"
        role="img"
        aria-label="Illustrated avatar of Tantra"
      >
        <defs>
          <clipPath id="eyeL-clip">
            <ellipse cx="160" cy="192" rx="21" ry="15" />
          </clipPath>
          <clipPath id="eyeR-clip">
            <ellipse cx="240" cy="192" rx="21" ry="15" />
          </clipPath>
        </defs>

        {/* torso — static, slow breathing loop */}
        <g
          style={{
            animation: reduceMotion
              ? undefined
              : "breathe 5.8s ease-in-out infinite",
            transformOrigin: "200px 480px",
          }}
        >
          {/* neck sits under the shirt so the collar edge reads cleanly */}
          <path
            d="M 176 300 Q 200 322 224 300 L 226 348 Q 200 360 174 348 Z"
            fill="#c4854f"
          />
          {/* shoulders run past the frame so the circular crop stays filled */}
          <path
            d="M 118 320 Q 200 296 282 320 Q 372 342 378 480 L 22 480 Q 28 342 118 320 Z"
            fill="#2e3b5c"
          />
          {/* collar opening */}
          <path
            d="M 170 322 Q 200 350 230 322 Q 200 336 170 322 Z"
            fill="#26314d"
          />
        </g>

        {/* head — turns toward the hovered destination */}
        <motion.g style={{ x: headX, y: headY, rotate: headRotateFinal }}>
          {/* hair, back mass */}
          <path
            d="M 108 212 Q 96 120 148 88 Q 200 62 252 88 Q 304 120 292 212 Q 292 150 260 150 Q 258 100 200 100 Q 142 100 140 150 Q 108 150 108 212 Z"
            fill="#171b2e"
          />

          <ellipse cx="112" cy="198" rx="13" ry="21" fill="#c4854f" />
          <ellipse cx="288" cy="198" rx="13" ry="21" fill="#c4854f" />

          {/* face */}
          <path
            d="M 200 92 Q 278 92 284 178 Q 288 234 264 270 Q 236 298 200 298 Q 164 298 136 270 Q 112 234 116 178 Q 122 92 200 92 Z"
            fill="#d99a68"
          />
          <path
            d="M 136 252 Q 168 294 200 298 Q 232 294 264 252 Q 234 280 200 282 Q 166 280 136 252 Z"
            fill="#c4854f"
            opacity="0.4"
          />

          {/* fringe */}
          <path
            d="M 118 160 Q 112 108 160 92 Q 150 118 158 140 Q 140 130 132 158 Z"
            fill="#171b2e"
          />
          <path
            d="M 150 152 Q 148 100 200 90 Q 246 90 262 130 Q 236 110 210 118 Q 224 134 220 152 Q 196 120 176 132 Q 184 146 178 158 Q 164 136 150 152 Z"
            fill="#171b2e"
          />
          <path
            d="M 250 132 Q 278 120 284 160 Q 272 140 258 148 Z"
            fill="#171b2e"
          />

          <motion.g style={{ y: browLift }}>
            <path
              d="M 140 168 Q 158 158 180 165"
              fill="none"
              stroke="#171b2e"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M 220 165 Q 242 158 260 168"
              fill="none"
              stroke="#171b2e"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </motion.g>

          {/* eyes */}
          <g>
            <ellipse cx="160" cy="192" rx="21" ry="15" fill="#ffffff" />
            <g clipPath="url(#eyeL-clip)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="160" cy="192" r="9" fill="#1a1410" />
                <circle cx="163.4" cy="188" r="2.6" fill="#ffffff" />
              </motion.g>
            </g>
            <path
              d="M 139 192 Q 160 177 181 192 Q 160 185 139 192 Z"
              fill="#d99a68"
              style={{ animation: blink, transformOrigin: "160px 180px" }}
            />
          </g>
          <g>
            <ellipse cx="240" cy="192" rx="21" ry="15" fill="#ffffff" />
            <g clipPath="url(#eyeR-clip)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="240" cy="192" r="9" fill="#1a1410" />
                <circle cx="243.4" cy="188" r="2.6" fill="#ffffff" />
              </motion.g>
            </g>
            <path
              d="M 219 192 Q 240 177 261 192 Q 240 185 219 192 Z"
              fill="#d99a68"
              style={{ animation: blink, transformOrigin: "240px 180px" }}
            />
          </g>

          <path
            d="M 197 202 Q 193 216 199 222 Q 203 224 207 221"
            fill="none"
            stroke="#a86b3c"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* mouth: neutral <-> smile crossfade, driven by engagement */}
          <motion.path
            d="M 181 252 Q 200 256 219 252"
            fill="none"
            stroke="#8f4d38"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ opacity: neutralOpacity }}
          />
          <motion.path
            d="M 178 250 Q 200 265 222 250"
            fill="none"
            stroke="#8f4d38"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ opacity: smileOpacity }}
          />
        </motion.g>
      </svg>
    </div>
  );
}
