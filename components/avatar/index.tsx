"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  SKIN,
  Nose,
  BrowLeft,
  BrowRight,
  MouthNeutral,
  MouthSmile,
  EyeLeftSclera,
  EyeLeftIris,
  EyeRightSclera,
  EyeRightIris,
} from "./parts/art";

/*
  Hand-drawn artwork, animated.

  The four heavy layers ship as WebP from public/avatar. They are painterly
  traces — as SVG they came to 1.5MB against 214KB rasterised — and every one
  of them only ever moves rigidly, which a raster handles perfectly. The small
  features stay vector, because they have to move relative to the head.

  Layer order matters: hair-back sits behind the head and hair-front in front,
  with the features between them, so the whole stack turns as one unit.

  Motion design. The avatar follows the real cursor. Two things keep it reading
  as attention rather than a puppet:

  1. Eyes lead, head follows. The pupil spring is much faster than the head
     spring, so a glance starts at the eyes and the head catches up.
  2. Nothing overshoots. Both springs sit at or past critical damping, so the
     head arrives and stops rather than wobbling.

  Idle after a still cursor, so it never looks frozen mid-stare.
*/
const EYE_SPRING = { stiffness: 320, damping: 32, mass: 0.5 }; // zeta ~1.27
const HEAD_SPRING = { stiffness: 105, damping: 22, mass: 1.1 }; // zeta ~1.03
const MOOD_SPRING = { stiffness: 90, damping: 18, mass: 0.8 };
/*
  The torso follows the head at a fraction of its travel, on a slower spring so
  it arrives late. That lag is the whole point: a head that turns while the
  body stays rigid reads as a bobblehead, and matching them exactly reads as
  one flat sprite sliding around.
*/
const BODY_SPRING = { stiffness: 58, damping: 21, mass: 1.4 }; // zeta ~1.15
const BODY_FOLLOW = { x: 0.26, y: 0.16, rotate: 0.34 };

const IDLE_AFTER_MS = 2600;

/*
  Geometry, all in the artwork's own 1000x1200 space.

  The parts were drawn on one shared canvas, so they already line up; only the
  eyes needed adjusting, because the standalone eye art is drawn larger than
  the sockets in head.webp. EYE_SCALE shrinks each about its own centre and
  the clip keeps the top of the ball behind the lid line.
*/
const EYE_L = { cx: 416, cy: 472 };
const EYE_R = { cx: 586, cy: 469 };
const EYE_SCALE = 0.82;
const EYE_DY = 4;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}


/** One eye: clipped so the ball sits behind a lid line and can't escape. */
function Eye({
  side,
  Sclera,
  Iris,
  pupilX,
  pupilY,
  lidRise,
  blink,
}: {
  side: "L" | "R";
  Sclera: () => React.JSX.Element;
  Iris: () => React.JSX.Element;
  pupilX: MotionValue<number>;
  pupilY: MotionValue<number>;
  lidRise: MotionValue<number>;
  blink?: string;
}) {
  const e = side === "L" ? EYE_L : EYE_R;
  const cy = e.cy + EYE_DY;
  const rx = 44;
  const ry = 33;
  return (
    <g clipPath={`url(#av-eye${side})`}>
      <g transform={`translate(${e.cx} ${cy}) scale(${EYE_SCALE}) translate(${-e.cx} ${-e.cy})`}>
        <Sclera />
        <motion.g style={{ x: pupilX, y: pupilY }}>
          <Iris />
        </motion.g>
      </g>
      {/* lower lid lifts on a smile */}
      <motion.ellipse
        cx={e.cx}
        cy={cy + ry + 6}
        rx={rx + 6}
        ry={ry * 0.7}
        fill={SKIN}
        style={{ y: lidRise }}
      />
      {/* blink lid: collapsed at rest, snaps shut for a few frames */}
      <rect
        x={e.cx - rx - 8}
        y={cy - ry - 10}
        width={(rx + 8) * 2}
        height={(ry + 10) * 2}
        fill={SKIN}
        style={{ animation: blink, transformOrigin: `${e.cx}px ${cy - ry - 10}px` }}
      />
    </g>
  );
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
  const bodyX = useSpring(rawHeadX, BODY_SPRING);
  const bodyY = useSpring(rawHeadY, BODY_SPRING);
  const bodyRotate = useSpring(rawHeadRotate, BODY_SPRING);
  const idleAmp = useSpring(rawIdleAmp, MOOD_SPRING);

  const idleYaw = useMotionValue(0);
  const idlePitch = useMotionValue(0);
  const lastMove = useRef(0);

  useAnimationFrame((t) => {
    if (reduceMotion) return;
    const s = t / 1000;
    idleYaw.set(Math.sin(s / 3.7) * 6);
    idlePitch.set(Math.sin(s / 4.9 + 1.3) * 3);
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
    ([r, i, a]) => (r as number) + (i as number) * (a as number) * 0.18,
  );

  const bodyXFinal = useTransform(
    [bodyX, idleYaw, idleAmp] as const,
    ([b, i, a]) => (b as number) * BODY_FOLLOW.x + (i as number) * (a as number) * 0.35,
  );
  const bodyYFinal = useTransform(
    [bodyY, idlePitch, idleAmp] as const,
    ([b, i, a]) => (b as number) * BODY_FOLLOW.y + (i as number) * (a as number) * 0.3,
  );
  const bodyRotateFinal = useTransform(
    [bodyRotate, idleYaw, idleAmp] as const,
    ([r, i, a]) => (r as number) * BODY_FOLLOW.rotate + (i as number) * (a as number) * 0.05,
  );

  const browLift = useTransform(mood, (v) => v * -6);
  const smileOpacity = mood;
  const neutralOpacity = useTransform(mood, (v) => 1 - v);
  // A real smile pushes the lower lid up; the squint is what sells it.
  const lidRise = useTransform(mood, (v) => v * -7);

  useEffect(() => {
    rawMood.set(smiling ? 1 : 0);
  }, [smiling, rawMood]);

  useEffect(() => {
    if (reduceMotion) return;

    // A pinned target (a hovered nav item) outranks the cursor, so the head
    // commits to it instead of drifting as the pointer keeps moving.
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

      // Ranges are in artwork units: 1000 wide, so roughly 2.5x the old canvas.
      rawPupilX.set(nx * 14 * gain);
      rawPupilY.set(ny * 9 * gain);
      rawHeadX.set(nx * 40 * gain);
      rawHeadY.set(ny * 26 * gain);
      rawHeadRotate.set(nx * 4 * gain);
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
        viewBox="0 0 1000 1200"
        className="h-full w-full"
        role="img"
        aria-label="Illustrated avatar of Ariel"
      >
        <defs>
          {/* Almond windows: the lid line hides the top of the eyeball, which
              is what stops it reading as a bulging sphere on the skin. */}
          <clipPath id="av-eyeL">
            <path d="M 376 476 Q 416 420 456 476 Q 416 514 376 476 Z" />
          </clipPath>
          <clipPath id="av-eyeR">
            <path d="M 546 473 Q 586 417 626 473 Q 586 511 546 473 Z" />
          </clipPath>
        </defs>

        {/* torso — trails the head, with the breathing loop nested inside so
            the CSS animation and the spring don't fight for `transform` */}
        <motion.g
          style={{
            x: bodyXFinal,
            y: bodyYFinal,
            rotate: bodyRotateFinal,
            transformOrigin: "500px 1200px",
          }}
        >
          <g
            style={{
              animation: reduceMotion ? undefined : "breathe 5.8s ease-in-out infinite",
              transformOrigin: "500px 1200px",
            }}
          >
            {/* Raised slightly so the body's neck tucks under the head's chin — a
                butt-joint between two alpha edges leaves a visible seam, and the
                torso now moves independently, which would open it further. */}
            <image href="/avatar/body.webp" x="0" y="-12" width="1000" height="1200" />
          </g>
        </motion.g>

        {/* head — everything here turns together */}
        <motion.g style={{ x: headX, y: headY, rotate: headRotateFinal }}>
          <image href="/avatar/hair-back.webp" x="0" y="0" width="1000" height="1200" />
          <image href="/avatar/head.webp" x="0" y="0" width="1000" height="1200" />

          <Nose />

          <Eye
            side="L"
            Sclera={EyeLeftSclera}
            Iris={EyeLeftIris}
            pupilX={pupilX}
            pupilY={pupilY}
            lidRise={lidRise}
            blink={blink}
          />
          <Eye
            side="R"
            Sclera={EyeRightSclera}
            Iris={EyeRightIris}
            pupilX={pupilX}
            pupilY={pupilY}
            lidRise={lidRise}
            blink={blink}
          />

          <motion.g style={{ y: browLift }}>
            <BrowLeft />
            <BrowRight />
          </motion.g>

          <motion.g style={{ opacity: neutralOpacity }}>
            <MouthNeutral />
          </motion.g>
          <motion.g style={{ opacity: smileOpacity }}>
            <MouthSmile />
          </motion.g>

          <image href="/avatar/hair-front.webp" x="0" y="0" width="1000" height="1200" />
        </motion.g>
      </svg>
    </div>
  );
}
