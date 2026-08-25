"use client";

import { motion, type MotionValue } from "framer-motion";

/*
  One eye, mirrored by its `cx`.

  Large and round, as in the head texture map — generous white, a warm brown
  iris with a dark limbal ring, and a big highlight at the upper left. The
  previous narrow dark eyes were the single thing most responsible for it
  reading as somebody else.

  Two lids do separate jobs: `lidRise` lifts the lower lid when smiling, and
  the blink lid sits collapsed at rest and snaps shut for a few frames.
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
  const l = cx - 24;
  const r = cx + 24;

  return (
    <g>
      <path d={`M ${l} 206 Q ${cx} 184 ${r} 206 Q ${cx} 225 ${l} 206 Z`} fill="#fdfcfa" />
      <g clipPath={`url(#${clipId})`}>
        <motion.g style={{ x: pupilX, y: pupilY }}>
          <circle cx={cx} cy={206} r={12} fill="url(#av-iris)" />
          {/* limbal ring — the reference irises have a distinct dark rim */}
          <circle
            cx={cx}
            cy={206}
            r={12}
            fill="none"
            stroke="#2e1c0d"
            strokeWidth="1.6"
            opacity="0.75"
          />
          <circle cx={cx} cy={206} r={5.6} fill="#160e07" />
          <circle cx={cx + 4} cy={201} r={3.6} fill="#ffffff" />
          <circle cx={cx - 5} cy={210} r={1.6} fill="#ffffff" opacity="0.55" />
        </motion.g>
        {/* socket shadow under the upper lid */}
        <path
          d={`M ${l - 2} 204 Q ${cx} 182 ${r + 2} 204 Q ${cx} 190 ${l - 2} 204 Z`}
          fill="#b87a55"
          opacity="0.3"
        />
        <motion.path
          d={`M ${l - 2} 219 Q ${cx} 231 ${r + 2} 219 L ${r + 2} 232 L ${l - 2} 232 Z`}
          fill="url(#av-skin)"
          style={{ y: lidRise }}
        />
        <path
          d={`M ${l - 3} 182 L ${r + 3} 182 L ${r + 3} 232 L ${l - 3} 232 Z`}
          fill="url(#av-skin)"
          style={{ animation: blink, transformOrigin: `${cx}px 182px` }}
        />
      </g>
      {/* lash line above, soft lower lid below */}
      <path
        d={`M ${l} 206 Q ${cx} 184 ${r} 206`}
        fill="none"
        stroke="#43301f"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d={`M ${l + 4} 218 Q ${cx} 227 ${r - 4} 218`}
        fill="none"
        stroke="#c08a63"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.6"
      />
    </g>
  );
}

/*
  Brows: thick at the inner end, arcing up and tapering out — the reference
  brows have a real arch, where the previous pass had straight heavy blocks.
*/
export function Brows({ lift }: { lift: MotionValue<number> }) {
  return (
    <motion.g style={{ y: lift }}>
      <path
        d="M 136 186 Q 146 168 168 164 Q 188 162 199 172 L 196 179 Q 185 171 169 173 Q 150 176 141 191 Z"
        fill="#4a3529"
      />
      <path
        d="M 264 186 Q 254 168 232 164 Q 212 162 201 172 L 204 179 Q 215 171 231 173 Q 250 176 259 191 Z"
        fill="#4a3529"
      />
    </motion.g>
  );
}
