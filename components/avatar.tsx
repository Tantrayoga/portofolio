"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

export type HoverPoint = { x: number; y: number } | null;

const TRACK_SPRING = { stiffness: 140, damping: 18, mass: 0.6 };
const AMP_SPRING = { stiffness: 90, damping: 16, mass: 0.7 };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function Avatar({ target }: { target: HoverPoint }) {
  const rootRef = useRef<HTMLDivElement>(null);

  const rawPupilX = useMotionValue(0);
  const rawPupilY = useMotionValue(0);
  const rawHeadX = useMotionValue(0);
  const rawHeadRotate = useMotionValue(0);
  const rawHeadY = useMotionValue(0);
  const rawEngagement = useMotionValue(0);
  const rawIdleAmp = useMotionValue(1);

  const pupilX = useSpring(rawPupilX, TRACK_SPRING);
  const pupilY = useSpring(rawPupilY, TRACK_SPRING);
  const headTurn = useSpring(rawHeadX, TRACK_SPRING);
  const headRotate = useSpring(rawHeadRotate, TRACK_SPRING);
  const headTilt = useSpring(rawHeadY, TRACK_SPRING);
  const engagement = useSpring(rawEngagement, AMP_SPRING);
  const idleAmp = useSpring(rawIdleAmp, AMP_SPRING);

  const idleYaw = useMotionValue(0);
  const idlePitch = useMotionValue(0);

  useAnimationFrame((t) => {
    const s = t / 1000;
    idleYaw.set(Math.sin(s / 3.4) * 2.6);
    idlePitch.set(Math.sin(s / 4.1 + 1.3) * 1.3);
  });

  const headX = useTransform(
    [headTurn, idleYaw, idleAmp] as const,
    ([hx, iy, a]) => (hx as number) + (iy as number) * (a as number),
  );
  const headRotateFinal = useTransform(
    [headRotate, idleYaw, idleAmp] as const,
    ([hr, iy, a]) => (hr as number) + (iy as number) * (a as number) * 0.5,
  );
  const headY = useTransform(
    [headTilt, idlePitch, idleAmp] as const,
    ([hy, ip, a]) => (hy as number) + (ip as number) * (a as number),
  );

  const browLift = useTransform(engagement, (v) => v * -1.6);
  const smileOpacity = engagement;
  const neutralOpacity = useTransform(engagement, (v) => 1 - v);

  useEffect(() => {
    const update = () => {
      const active = !!target;
      rawIdleAmp.set(active ? 0 : 1);
      rawEngagement.set(active ? 1 : 0);

      if (!active || !rootRef.current) {
        rawPupilX.set(0);
        rawPupilY.set(0);
        rawHeadX.set(0);
        rawHeadRotate.set(0);
        rawHeadY.set(0);
        return;
      }

      const rect = rootRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height * 0.36;
      const dx = target!.x - centerX;
      const dy = target!.y - centerY;

      // Independent horizontal/vertical reach (not a true unit vector) —
      // nav links sit almost directly below the avatar, so a physically
      // accurate angle would barely turn the head sideways. Exaggerating
      // the horizontal axis reads far more clearly as "looking toward X".
      const nx = clamp(dx / 190, -1, 1);
      const ny = clamp(dy / 260, -1, 1);

      rawPupilX.set(nx * 11);
      rawPupilY.set(ny * 6.5);
      rawHeadX.set(nx * 26);
      rawHeadRotate.set(nx * 15);
      rawHeadY.set(ny * 18);
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return (
    <div ref={rootRef} className="w-full h-full select-none">
      <svg
        viewBox="0 0 400 480"
        className="w-full h-full"
        role="img"
        aria-label="Illustrated avatar of Ariel"
      >
        <defs>
          <clipPath id="eyeL-clip">
            <ellipse cx="160" cy="190" rx="21" ry="15" />
          </clipPath>
          <clipPath id="eyeR-clip">
            <ellipse cx="240" cy="190" rx="21" ry="15" />
          </clipPath>
        </defs>

        {/* body — static, gentle breathing loop */}
        <g style={{ animation: "breathe 5.6s ease-in-out infinite", transformOrigin: "200px 480px" }}>
          <path
            d="M 130 312 Q 200 292 270 312 Q 320 330 322 480 L 78 480 Q 80 330 130 312 Z"
            fill="#9c8b7c"
          />
          <path
            d="M 176 300 Q 200 320 224 300 L 226 340 Q 200 352 174 340 Z"
            fill="#c98f5e"
          />
          {/* necklace */}
          <path
            d="M 172 322 Q 200 350 228 322"
            fill="none"
            stroke="#b9c0c6"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <g transform="translate(200 356)">
            <rect x="-2.4" y="-9" width="4.8" height="18" rx="1.5" fill="#c9ced2" />
            <rect x="-8" y="-3.5" width="16" height="4.8" rx="1.5" fill="#c9ced2" />
          </g>
        </g>

        {/* head group — this is what turns toward the hovered link */}
        <motion.g style={{ x: headX, y: headY, rotate: headRotateFinal }}>
          {/* hair back */}
          <path
            d="M 108 210 Q 96 120 148 88 Q 200 62 252 88 Q 304 120 292 210 Q 292 150 260 150 Q 258 100 200 100 Q 142 100 140 150 Q 108 150 108 210 Z"
            fill="#1c1512"
          />

          {/* ears */}
          <ellipse cx="112" cy="196" rx="13" ry="21" fill="#c98f5e" />
          <ellipse cx="288" cy="196" rx="13" ry="21" fill="#c98f5e" />

          {/* head / face */}
          <path
            d="M 200 92 Q 278 92 284 176 Q 288 232 264 268 Q 236 296 200 296 Q 164 296 136 268 Q 112 232 116 176 Q 122 92 200 92 Z"
            fill="#c98f5e"
          />
          {/* soft jaw shading */}
          <path
            d="M 136 250 Q 168 292 200 296 Q 232 292 264 250 Q 234 278 200 280 Q 166 278 136 250 Z"
            fill="#b87d4b"
            opacity="0.35"
          />

          {/* hair front fringe */}
          <path
            d="M 118 158 Q 112 108 160 92 Q 150 118 158 138 Q 140 128 132 156 Z"
            fill="#1c1512"
          />
          <path
            d="M 150 150 Q 148 100 200 90 Q 246 90 262 128 Q 236 108 210 116 Q 224 132 220 150 Q 196 118 176 130 Q 184 144 178 156 Q 164 134 150 150 Z"
            fill="#1c1512"
          />
          <path
            d="M 250 130 Q 278 118 284 158 Q 272 138 258 146 Z"
            fill="#1c1512"
          />

          {/* eyebrows */}
          <motion.g style={{ y: browLift }}>
            <path
              d="M 140 166 Q 158 156 180 163"
              fill="none"
              stroke="#1c1512"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M 220 163 Q 242 156 260 166"
              fill="none"
              stroke="#1c1512"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </motion.g>

          {/* eyes */}
          <g>
            <ellipse cx="160" cy="190" rx="21" ry="15" fill="#faf6f0" />
            <g clipPath="url(#eyeL-clip)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="160" cy="190" r="9" fill="#2b1b12" />
                <circle cx="163" cy="186" r="2.4" fill="#faf6f0" />
              </motion.g>
            </g>
            <path
              d="M 139 190 Q 160 175 181 190 L 181 190 Q 160 183 139 190 Z"
              fill="#c98f5e"
              style={{
                animation: "blink 5.4s ease-in-out infinite",
                transformOrigin: "160px 178px",
              }}
            />
          </g>
          <g>
            <ellipse cx="240" cy="190" rx="21" ry="15" fill="#faf6f0" />
            <g clipPath="url(#eyeR-clip)">
              <motion.g style={{ x: pupilX, y: pupilY }}>
                <circle cx="240" cy="190" r="9" fill="#2b1b12" />
                <circle cx="243" cy="186" r="2.4" fill="#faf6f0" />
              </motion.g>
            </g>
            <path
              d="M 219 190 Q 240 175 261 190 L 261 190 Q 240 183 219 190 Z"
              fill="#c98f5e"
              style={{
                animation: "blink 6.1s ease-in-out infinite 0.2s",
                transformOrigin: "240px 178px",
              }}
            />
          </g>

          {/* nose */}
          <path
            d="M 197 200 Q 193 214 199 220 Q 203 222 207 219"
            fill="none"
            stroke="#a8724a"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.6"
          />

          {/* mustache shadow */}
          <path
            d="M 178 236 Q 200 244 222 236"
            fill="none"
            stroke="#6b4a35"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.16"
          />

          {/* mouth: neutral <-> soft smile crossfade */}
          <motion.path
            d="M 180 250 Q 200 254 220 250"
            fill="none"
            stroke="#8b4a3d"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ opacity: neutralOpacity }}
          />
          <motion.path
            d="M 178 248 Q 200 262 222 248"
            fill="none"
            stroke="#8b4a3d"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ opacity: smileOpacity }}
          />
        </motion.g>
      </svg>
    </div>
  );
}
