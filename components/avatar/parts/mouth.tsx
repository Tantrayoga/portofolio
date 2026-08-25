"use client";

import { motion, type MotionValue } from "framer-motion";

/*
  Two lip shapes crossfaded rather than one path morphed — the resting mouth
  and the smile have different silhouettes, and a morph between them passes
  through shapes that are neither.
*/
export function Mouth({
  neutral,
  smile,
}: {
  neutral: MotionValue<number>;
  smile: MotionValue<number>;
}) {
  return (
    <>
      <motion.g style={{ opacity: neutral }}>
        <path
          d="M 177 260 Q 189 253 200 257 Q 211 253 223 260 Q 211 274 200 274 Q 189 274 177 260 Z"
          fill="#b8735c"
        />
        <path
          d="M 177 260 Q 200 266 223 260"
          fill="none"
          stroke="#7d4130"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </motion.g>
      <motion.g style={{ opacity: smile }}>
        <path
          d="M 172 256 Q 186 250 200 254 Q 214 250 228 256 Q 214 284 200 284 Q 186 284 172 256 Z"
          fill="#b8735c"
        />
        <path
          d="M 172 256 Q 200 280 228 256"
          fill="none"
          stroke="#7d4130"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </motion.g>
    </>
  );
}

/** Black crew tee and neck. Breathing lives on the wrapping group. */
export function Torso() {
  return (
    <>
      <path
        d="M 174 292 Q 200 316 226 292 L 229 348 Q 200 362 171 348 Z"
        fill="url(#av-skin-deep)"
      />
      <path
        d="M 112 334 Q 200 306 288 334 Q 378 358 384 480 L 16 480 Q 22 358 112 334 Z"
        fill="url(#av-shirt)"
      />
      <path
        d="M 158 338 Q 200 376 242 338 Q 200 356 158 338 Z"
        fill="#0b0b0d"
        opacity="0.85"
      />
      <path d="M 128 346 Q 120 402 122 480" fill="none" stroke="#3a3a3f" strokeWidth="2" opacity="0.35" />
      <path d="M 272 346 Q 280 402 278 480" fill="none" stroke="#3a3a3f" strokeWidth="2" opacity="0.35" />
    </>
  );
}
