"use client";

import { motion, type MotionValue } from "framer-motion";

/*
  Small soft lips with a cupid's bow, as in the head texture map — the
  previous pass had them far too wide and dark.

  Two shapes crossfaded rather than one path morphed: the resting mouth and
  the smile have different silhouettes, and a morph between them passes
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
          d="M 183 258 Q 192 251 200 254 Q 208 251 217 258 Q 208 268 200 268 Q 192 268 183 258 Z"
          fill="#d9948a"
        />
        <path
          d="M 183 258 Q 200 263 217 258"
          fill="none"
          stroke="#a86153"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </motion.g>
      <motion.g style={{ opacity: smile }}>
        <path
          d="M 178 255 Q 190 249 200 252 Q 210 249 222 255 Q 210 276 200 276 Q 190 276 178 255 Z"
          fill="#d9948a"
        />
        <path
          d="M 178 255 Q 200 272 222 255"
          fill="none"
          stroke="#a86153"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </motion.g>
    </>
  );
}

/*
  Charcoal collared button-up, from the clothing reference — pointed collar,
  a placket with buttons down the centre, and the monogrammed chest pocket.
  It was a black crew tee before, which was simply the wrong garment.
*/
export function Torso() {
  return (
    <>
      <path
        d="M 176 282 Q 200 308 224 282 L 227 338 Q 200 350 173 338 Z"
        fill="url(#av-skin-deep)"
      />

      {/* shirt body */}
      <path
        d="M 114 330 Q 200 300 286 330 Q 376 354 382 480 L 18 480 Q 24 354 114 330 Z"
        fill="url(#av-shirt)"
      />

      {/* the shirt opening between the collar flaps */}
      <path d="M 172 330 L 200 392 L 228 330 Q 200 344 172 330 Z" fill="#31343a" />
      {/* collar flaps — pointed, one either side */}
      <path
        d="M 170 328 Q 152 340 150 366 L 186 356 L 200 392 L 176 336 Z"
        fill="#5b6068"
        stroke="#33363b"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M 230 328 Q 248 340 250 366 L 214 356 L 200 392 L 224 336 Z"
        fill="#5b6068"
        stroke="#33363b"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* placket and buttons */}
      <path d="M 190 390 L 210 390 L 210 480 L 190 480 Z" fill="#4f545b" />
      <path d="M 190 390 L 190 480" stroke="#33363b" strokeWidth="1.6" fill="none" />
      <path d="M 210 390 L 210 480" stroke="#33363b" strokeWidth="1.6" fill="none" />
      <circle cx="200" cy="410" r="3.4" fill="#2a2d32" />
      <circle cx="200" cy="440" r="3.4" fill="#2a2d32" />
      <circle cx="200" cy="476" r="3.4" fill="#2a2d32" />

      {/* chest pocket with the monogram */}
      <path
        d="M 244 402 L 288 402 L 288 432 L 266 444 L 244 432 Z"
        fill="#4b4f56"
        stroke="#33363b"
        strokeWidth="1.4"
      />
      <text
        x="266"
        y="424"
        textAnchor="middle"
        fontSize="15"
        fontWeight="700"
        fill="#33363b"
        fontFamily="var(--font-archivo), sans-serif"
      >
        AP
      </text>

      {/* shoulder seams */}
      <path d="M 130 348 Q 120 406 122 480" fill="none" stroke="#33363b" strokeWidth="1.8" opacity="0.5" />
      <path d="M 270 348 Q 280 406 278 480" fill="none" stroke="#33363b" strokeWidth="1.8" opacity="0.5" />
    </>
  );
}
