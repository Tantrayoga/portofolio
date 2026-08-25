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
        <defs>
          {/* Light from the upper left, as in the reference render. */}
          <linearGradient id="av-skin" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor="#eeba90" />
            <stop offset="0.5" stopColor="#dda274" />
            <stop offset="1" stopColor="#c07f4f" />
          </linearGradient>
          <linearGradient id="av-skin-deep" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor="#c88a5c" />
            <stop offset="1" stopColor="#a86a3c" />
          </linearGradient>
          <linearGradient id="av-hair" x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0" stopColor="#51463e" />
            <stop offset="0.45" stopColor="#362e29" />
            <stop offset="1" stopColor="#1e1917" />
          </linearGradient>
          <linearGradient id="av-hair-hi" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6d5f54" stopOpacity="0.85" />
            <stop offset="1" stopColor="#6d5f54" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="av-shirt" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0" stopColor="#2b2b2f" />
            <stop offset="1" stopColor="#101012" />
          </linearGradient>
          <radialGradient id="av-iris" cx="0.42" cy="0.34" r="0.72">
            <stop offset="0" stopColor="#9c6636" />
            <stop offset="0.6" stopColor="#6f4423" />
            <stop offset="1" stopColor="#42280f" />
          </radialGradient>

          <clipPath id="av-eyeL">
            <path d="M 145 208 Q 166 189 187 208 Q 166 223 145 208 Z" />
          </clipPath>
          <clipPath id="av-eyeR">
            <path d="M 213 208 Q 234 189 255 208 Q 234 223 213 208 Z" />
          </clipPath>
        </defs>

        {/* torso — slow breathing loop */}
        <g
          style={{
            animation: reduceMotion ? undefined : "breathe 5.8s ease-in-out infinite",
            transformOrigin: "200px 480px",
          }}
        >
          <path
            d="M 172 286 Q 200 312 228 286 L 231 346 Q 200 360 169 346 Z"
            fill="url(#av-skin-deep)"
          />
          {/* black crew tee */}
          <path
            d="M 112 332 Q 200 304 288 332 Q 378 356 384 480 L 16 480 Q 22 356 112 332 Z"
            fill="url(#av-shirt)"
          />
          {/* collar opening, and the shoulder seam that gives the tee form */}
          <path
            d="M 158 336 Q 200 374 242 336 Q 200 354 158 336 Z"
            fill="#0b0b0d"
            opacity="0.85"
          />
          <path
            d="M 128 344 Q 120 400 122 480"
            fill="none"
            stroke="#3a3a3f"
            strokeWidth="2"
            opacity="0.35"
          />
          <path
            d="M 272 344 Q 280 400 278 480"
            fill="none"
            stroke="#3a3a3f"
            strokeWidth="2"
            opacity="0.35"
          />
        </g>

        {/* head — follows the cursor */}
        <motion.g style={{ x: headX, y: headY, rotate: headRotateFinal }}>
          {/*
            One continuous silhouette with a tufted top edge. Drawing the tufts
            as separate shapes left triangular gaps wherever they missed the
            back mass — the outline has to be a single path.
          */}
          <path
            d="M 112 228 Q 98 154 120 114 C 126 80 144 68 152 98 C 158 62 180 52 190 86 C 200 48 226 50 234 84 C 248 58 274 70 274 100 Q 296 124 290 228 Q 294 156 262 150 Q 256 100 200 100 Q 144 100 138 150 Q 106 156 112 228 Z"
            fill="url(#av-hair)"
          />

          {/* ears */}
          <ellipse cx="120" cy="214" rx="14" ry="20" fill="url(#av-skin)" />
          <path d="M 116 206 Q 125 210 122 223 Q 115 220 116 206 Z" fill="#b3703f" opacity="0.5" />
          <ellipse cx="280" cy="214" rx="14" ry="20" fill="url(#av-skin)" />
          <path d="M 284 206 Q 275 210 278 223 Q 285 220 284 206 Z" fill="#b3703f" opacity="0.5" />

          {/* face */}
          <path
            d="M 200 106 Q 271 106 276 194 Q 280 246 257 276 Q 232 302 200 302 Q 168 302 143 276 Q 120 246 124 194 Q 129 106 200 106 Z"
            fill="url(#av-skin)"
          />
          {/* jaw and temple shading — what makes it read as a form, not a shape */}
          <path
            d="M 141 258 Q 170 298 200 304 Q 230 298 259 258 Q 232 286 200 288 Q 168 286 141 258 Z"
            fill="#b3703f"
            opacity="0.3"
          />
          <path
            d="M 121 194 Q 124 232 136 256 Q 126 226 128 194 Z"
            fill="#b3703f"
            opacity="0.25"
          />
          <path
            d="M 279 194 Q 276 232 264 256 Q 274 226 272 194 Z"
            fill="#b3703f"
            opacity="0.25"
          />

          {/* cheeks warm with the smile */}
          <motion.g style={{ opacity: cheekOpacity }}>
            <ellipse cx="152" cy="250" rx="19" ry="11" fill="#cf7050" opacity="0.5" />
            <ellipse cx="248" cy="250" rx="19" ry="11" fill="#cf7050" opacity="0.5" />
          </motion.g>

          {/* fringe — side-swept, sitting low on the forehead */}
          <path
            d="M 120 194 Q 108 118 172 86 Q 238 70 282 108 Q 300 130 288 190 Q 282 168 266 170 Q 244 142 216 168 Q 190 150 164 174 Q 142 166 130 182 Q 124 186 120 194 Z"
            fill="url(#av-hair)"
          />
          {/* a soft contact shadow under the fringe, not a hard band */}
          <path
            d="M 132 182 Q 160 168 190 178 Q 224 164 268 174 Q 226 176 190 188 Q 158 180 132 190 Z"
            fill="#1e1917"
            opacity="0.16"
          />
          {/* strand separation, kept inside the silhouette */}
          <g fill="none" stroke="#191412" strokeWidth="1.8" strokeLinecap="round" opacity="0.28">
            <path d="M 146 132 Q 160 104 184 92" />
            <path d="M 172 112 Q 194 90 220 88" />
            <path d="M 206 100 Q 232 88 256 100" />
            <path d="M 240 104 Q 264 116 278 140" />
          </g>
          {/* soft sheen across the crown */}
          <path
            d="M 142 130 Q 174 92 214 88 Q 178 108 158 146 Z"
            fill="url(#av-hair-hi)"
            opacity="0.5"
          />

          {/* brows — filled, softly tapered */}
          <motion.g style={{ y: browLift }}>
            <path
              d="M 146 186 Q 166 172 194 180 L 193 186 Q 167 180 149 191 Z"
              fill="#42352c"
            />
            <path
              d="M 254 186 Q 234 172 206 180 L 207 186 Q 233 180 251 191 Z"
              fill="#42352c"
            />
          </motion.g>

          {/* eyes */}
          <g>
            <path d="M 145 208 Q 166 189 187 208 Q 166 223 145 208 Z" fill="#fdfaf6" />
            <g clipPath="url(#av-eyeL)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="166" cy="208" r="11" fill="url(#av-iris)" />
                <circle cx="166" cy="208" r="5.2" fill="#170f0b" />
                <circle cx="170" cy="203" r="3.1" fill="#ffffff" />
                <circle cx="161.5" cy="212" r="1.5" fill="#ffffff" opacity="0.6" />
              </motion.g>
              {/* upper lid shadow — depth, so the eye sits in a socket */}
              <path d="M 143 206 Q 166 186 189 206 Q 166 196 143 206 Z" fill="#7a4a26" opacity="0.3" />
              {/* lower lid rises on a smile */}
              <motion.path
                d="M 143 216 Q 166 230 189 216 L 189 228 L 143 228 Z"
                fill="url(#av-skin)"
                style={{ y: lidRise }}
              />
              {/* blink lid: collapsed at rest, snaps shut for a few frames */}
              <path
                d="M 142 190 L 190 190 L 190 228 L 142 228 Z"
                fill="url(#av-skin)"
                style={{ animation: blink, transformOrigin: "166px 190px" }}
              />
            </g>
            <path
              d="M 144 207 Q 166 187 188 207"
              fill="none"
              stroke="#3a2b22"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
          <g>
            <path d="M 213 208 Q 234 189 255 208 Q 234 223 213 208 Z" fill="#fdfaf6" />
            <g clipPath="url(#av-eyeR)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="234" cy="208" r="11" fill="url(#av-iris)" />
                <circle cx="234" cy="208" r="5.2" fill="#170f0b" />
                <circle cx="238" cy="203" r="3.1" fill="#ffffff" />
                <circle cx="229.5" cy="212" r="1.5" fill="#ffffff" opacity="0.6" />
              </motion.g>
              <path d="M 211 206 Q 234 186 257 206 Q 234 196 211 206 Z" fill="#7a4a26" opacity="0.3" />
              <motion.path
                d="M 211 216 Q 234 230 257 216 L 257 228 L 211 228 Z"
                fill="url(#av-skin)"
                style={{ y: lidRise }}
              />
              <path
                d="M 210 190 L 258 190 L 258 228 L 210 228 Z"
                fill="url(#av-skin)"
                style={{ animation: blink, transformOrigin: "234px 190px" }}
              />
            </g>
            <path
              d="M 212 207 Q 234 187 256 207"
              fill="none"
              stroke="#3a2b22"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>

          {/*
            Nose. Light comes from the upper left, so the shadow sits on the
            right flank and under the tip, with a highlight on the ball — that
            is what makes it read as a form rather than a smudge.
          */}
          <path
            d="M 203 208 Q 215 232 209 243 Q 200 248 193 244 Q 189 238 192 233 Q 200 222 203 208 Z"
            fill="#b3703f"
            opacity="0.38"
          />
          <ellipse cx="200" cy="246" rx="14" ry="5.5" fill="#b3703f" opacity="0.22" />
          <ellipse cx="200" cy="237" rx="5.5" ry="4.2" fill="#f2c69f" opacity="0.45" />
          <ellipse cx="191" cy="243" rx="3.4" ry="2.2" fill="#8f5629" opacity="0.7" />
          <ellipse cx="209" cy="243" rx="3.4" ry="2.2" fill="#8f5629" opacity="0.7" />

          {/* mouth: a soft closed smile that widens on hover */}
          <motion.g style={{ opacity: neutralOpacity }}>
            <path d="M 180 262 Q 200 272 220 262 Q 200 281 180 262 Z" fill="#bd7b63" />
            <path
              d="M 180 262 Q 200 271 220 262"
              fill="none"
              stroke="#8f4c39"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </motion.g>
          <motion.g style={{ opacity: smileOpacity }}>
            <path d="M 174 257 Q 200 287 226 257 Q 200 274 174 257 Z" fill="#bd7b63" />
            <path
              d="M 174 257 Q 200 285 226 257"
              fill="none"
              stroke="#8f4c39"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
}
