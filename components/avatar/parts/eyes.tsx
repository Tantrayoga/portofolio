"use client";

import { motion, type MotionValue } from "framer-motion";

/*
  One eye, mirrored by its `cx`. Narrow and dark, following the photo rather
  than the render's larger lighter eyes.

  Two lids do separate jobs: `lidRise` lifts the lower lid when smiling — the
  squint is what makes a smile read as an expression rather than a swapped
  mouth — while the blink lid sits collapsed at rest and snaps shut for a few
  frames.
*/
export function Eye({
  cx,
  clipId,
  pupilX,
  pupilY,
  lidRise,
  blink,
}: {
  cx: number;
  clipId: string;
  pupilX: MotionValue<number>;
  pupilY: MotionValue<number>;
  lidRise: MotionValue<number>;
  blink?: string;
}) {
  const l = cx - 21;
  const r = cx + 21;

  return (
    <g>
      <path d={`M ${l} 202 Q ${cx} 188 ${r} 202 Q ${cx} 214 ${l} 202 Z`} fill="#fbf7f2" />
      <g clipPath={`url(#${clipId})`}>
        <motion.g style={{ x: pupilX, y: pupilY }}>
          <circle cx={cx} cy={202} r={9.6} fill="url(#av-iris)" />
          <circle cx={cx} cy={202} r={4.6} fill="#0d0806" />
          <circle cx={cx + 3.4} cy={198} r={2.7} fill="#ffffff" />
          <circle cx={cx - 4} cy={205} r={1.3} fill="#ffffff" opacity="0.55" />
        </motion.g>
        {/* socket shadow under the upper lid */}
        <path
          d={`M ${l - 2} 200 Q ${cx} 186 ${r + 2} 200 Q ${cx} 192 ${l - 2} 200 Z`}
          fill="#6d4222"
          opacity="0.34"
        />
        <motion.path
          d={`M ${l - 2} 210 Q ${cx} 220 ${r + 2} 210 L ${r + 2} 220 L ${l - 2} 220 Z`}
          fill="url(#av-skin)"
          style={{ y: lidRise }}
        />
        <path
          d={`M ${l - 3} 186 L ${r + 3} 186 L ${r + 3} 220 L ${l - 3} 220 Z`}
          fill="url(#av-skin)"
          style={{ animation: blink, transformOrigin: `${cx}px 186px` }}
        />
      </g>
      {/* lash line, then the low crease just above it */}
      <path
        d={`M ${l - 1} 201 Q ${cx} 186 ${r + 1} 201`}
        fill="none"
        stroke="#33241b"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d={`M ${l + 3} 191 Q ${cx} 183 ${r - 3} 191`}
        fill="none"
        stroke="#8a5e3c"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.5"
      />
    </g>
  );
}

/** Heavy, near-straight brows — the strongest single feature in the photo. */
export function Brows({ lift }: { lift: MotionValue<number> }) {
  return (
    <motion.g style={{ y: lift }}>
      <path d="M 140 182 Q 164 170 194 177 L 193 186 Q 165 180 143 191 Z" fill="#2b221c" />
      <path d="M 260 182 Q 236 170 206 177 L 207 186 Q 235 180 257 191 Z" fill="#2b221c" />
    </motion.g>
  );
}
