"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useReducedMotionPref } from "@/lib/prefs";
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
  The 13-layer avatar: hand-drawn artwork, animated.

  Architecture. Four heavy layers ship as WebP from public/avatar (body,
  hair-back, head, hair-front). They are painterly traces — 1.5MB as SVG
  against 210KB rasterised — and each only ever moves rigidly, which a raster
  handles perfectly. The nine facial features stay vector, because they move
  relative to the head: nose, both brows, both mouths, and each eye split into
  a fixed sclera and a tracking iris. Splitting by how a part moves, rather
  than by what it is, is what keeps this both small and fully animatable; a
  single SVG would be six times the bytes and a single raster could not blink.

  Physics. Every channel is a critically damped spring (zeta ~1.0), so things
  arrive and stop instead of wobbling. Eyes are the fastest, the head slower,
  the torso slowest: a glance starts at the eyes, the head catches up, and the
  body trails. Springs rather than tweens because the target changes on every
  pointer event, and a spring blends from its current velocity instead of
  restarting.

  Behaviour is a small state machine over three blendable expressions (smile,
  attentive, puzzled) plus gaze. Other components drive it through window
  events, since the avatar lives in a different subtree from the nav, the chat
  and the 404 page:
    avatar:look        { x, y } | null   pin the gaze to a point, or release it
    avatar:mood        boolean           smile (nav hover)
    avatar:expression  "attentive" | "puzzled" | null
*/
const EYE_SPRING = { stiffness: 280, damping: 26, mass: 0.6 }; // zeta ~1.00
const HEAD_SPRING = { stiffness: 120, damping: 22, mass: 1 }; // zeta ~1.00
/*
  The torso follows the head at a fraction of its travel, on the slowest
  spring, so it arrives late. That lag is the point: a head that turns while
  the body stays rigid reads as a bobblehead, and matching them exactly reads
  as one flat sprite sliding around.
*/
const BODY_SPRING = { stiffness: 60, damping: 20, mass: 1.65 }; // zeta ~1.00
const BODY_FOLLOW = { x: 0.26, y: 0.16, rotate: 0.34 };
const MOOD_SPRING = { stiffness: 90, damping: 18, mass: 0.8 };

const IDLE_AFTER_MS = 2600;
const BLINK_MIN_MS = 3200;
const BLINK_MAX_MS = 5800;
const BREATH_PERIOD_S = 5.8;

export type AvatarExpression = "attentive" | "puzzled" | null;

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

/*
  The pupil's resting position sits a touch above dead-centre, and looking up
  gets more travel than looking down. Without this, a target near the top of
  the viewport reads as barely more than a straight-ahead gaze — dead-centre
  eyes already read as "slightly down" against a round iris.
*/
const PUPIL_Y_BIAS = -5.6;
const PUPIL_Y_GAIN_UP = 14;
const PUPIL_Y_GAIN_DOWN = 8;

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
  blink: MotionValue<number>;
}) {
  const e = side === "L" ? EYE_L : EYE_R;
  const cy = e.cy + EYE_DY;
  const rx = 44;
  const ry = 33;
  return (
    <g clipPath={`url(#av-eye${side})`}>
      <g transform={`translate(${e.cx} ${cy}) scale(${EYE_SCALE}) translate(${-e.cx} ${-e.cy})`}>
        <Sclera />
        {/* Halo travels with the pupil rather than sitting fixed behind it.
            The sclera art is only painted to the shape of a neutral gaze, so
            wherever the pupil lands there can be a sliver of its dark
            outline/shadow strokes just past the iris's edge — this covers
            exactly that spot, softened to a fade rather than a hard-edged
            disc so it reads as part of the eye rather than a pasted patch. */}
        <motion.g style={{ x: pupilX, y: pupilY }}>
          <ellipse cx={e.cx} cy={e.cy} rx={26} ry={26} fill="url(#av-iris-halo)" />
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
      {/* blink lid: collapsed at rest, closes from the top for a few frames */}
      <motion.rect
        x={e.cx - rx - 8}
        y={cy - ry - 10}
        width={(rx + 8) * 2}
        height={(ry + 10) * 2}
        fill={SKIN}
        style={{ scaleY: blink, originX: 0.5, originY: 0 }}
      />
    </g>
  );
}

export default function Avatar({
  smiling = false,
  expression = null,
}: {
  smiling?: boolean;
  /** A held expression. Events can also set one; a prop wins while it is set. */
  expression?: AvatarExpression;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();

  const rawPupilX = useMotionValue(0);
  const rawPupilY = useMotionValue(PUPIL_Y_BIAS);
  const rawHeadX = useMotionValue(0);
  const rawHeadY = useMotionValue(0);
  const rawHeadRotate = useMotionValue(0);
  // Starts at a smile: that is the pose the server renders, and so the pose
  // shown without JavaScript and under reduced motion.
  const rawMood = useMotionValue(1);
  const rawAttentive = useMotionValue(0);
  const rawPuzzled = useMotionValue(0);
  const rawIdleAmp = useMotionValue(0);

  const pupilX = useSpring(rawPupilX, EYE_SPRING);
  const pupilY = useSpring(rawPupilY, EYE_SPRING);
  const headTurn = useSpring(rawHeadX, HEAD_SPRING);
  const headTilt = useSpring(rawHeadY, HEAD_SPRING);
  const headRotate = useSpring(rawHeadRotate, HEAD_SPRING);
  const bodyX = useSpring(rawHeadX, BODY_SPRING);
  const bodyY = useSpring(rawHeadY, BODY_SPRING);
  const bodyRotate = useSpring(rawHeadRotate, BODY_SPRING);
  const mood = useSpring(rawMood, MOOD_SPRING);
  const attentive = useSpring(rawAttentive, MOOD_SPRING);
  const puzzled = useSpring(rawPuzzled, MOOD_SPRING);
  const idleAmp = useSpring(rawIdleAmp, MOOD_SPRING);

  const idleYaw = useMotionValue(0);
  const idlePitch = useMotionValue(0);
  const breath = useMotionValue(0);
  const blink = useMotionValue(0);
  const lastInput = useRef(0);

  /* --- idle loop: sinusoidal breathing and a slow head sway ---------------- */

  useAnimationFrame((t) => {
    if (reduced) return;
    const s = t / 1000;
    idleYaw.set(Math.sin(s / 3.7) * 6);
    idlePitch.set(Math.sin(s / 4.9 + 1.3) * 3);
    breath.set(Math.sin((s * Math.PI * 2) / BREATH_PERIOD_S) * 0.5 + 0.5);

    // No pointer or keyboard input for a while: let go of the last target and
    // fade the idle loop in, so it never looks frozen mid-stare.
    if (performance.now() - lastInput.current > IDLE_AFTER_MS && rawIdleAmp.get() !== 1) {
      rawIdleAmp.set(1);
      rawPupilX.set(0);
      rawPupilY.set(PUPIL_Y_BIAS);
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
  const breathY = useTransform(
    [breath, idleAmp] as const,
    ([b, a]) => (b as number) * 1.8 * (a as number),
  );
  const breathScale = useTransform(
    [breath, idleAmp] as const,
    ([b, a]) => 1 + (b as number) * 0.006 * (a as number),
  );

  /* --- expression blend ------------------------------------------------- */

  const smileOpacity = mood;
  const neutralOpacity = useTransform(mood, (v) => 1 - v);
  // A real smile pushes the lower lid up; the squint is what sells it.
  const lidRise = useTransform(mood, (v) => v * -7);

  // Brows: lift with a smile, tilt inward when listening, and split when
  // puzzled (one raised, one flat). Left and right are the viewer's.
  const browLeftY = useTransform(
    [mood, attentive, puzzled] as const,
    ([m, a, p]) => (m as number) * -6 + (a as number) * 3 + (p as number) * 3,
  );
  const browLeftRotate = useTransform(
    [attentive, puzzled] as const,
    ([a, p]) => (a as number) * 6 + (p as number) * 2,
  );
  const browRightY = useTransform(
    [mood, attentive, puzzled] as const,
    ([m, a, p]) => (m as number) * -6 + (a as number) * 3 + (p as number) * -15,
  );
  const browRightRotate = useTransform(
    [attentive, puzzled] as const,
    ([a, p]) => (a as number) * -6 + (p as number) * -5,
  );

  // The inputs to the expression, kept in refs so event handlers and effects
  // always resolve against the latest of all of them.
  const smilingRef = useRef(smiling);
  const navSmileRef = useRef(false);
  const propExpressionRef = useRef<AvatarExpression>(expression);
  const eventExpressionRef = useRef<AvatarExpression>(null);
  const reducedRef = useRef(reduced);

  useEffect(() => {
    const resolve = () => {
      if (reducedRef.current) {
        // Static pose: a neutral smile, nothing else.
        rawMood.set(1);
        rawAttentive.set(0);
        rawPuzzled.set(0);
        return;
      }
      const held = propExpressionRef.current ?? eventExpressionRef.current;
      const wantsSmile = smilingRef.current || navSmileRef.current;
      if (held === "attentive") {
        rawMood.set(wantsSmile ? 0.3 : 0.1);
        rawAttentive.set(1);
        rawPuzzled.set(0);
      } else if (held === "puzzled") {
        rawMood.set(wantsSmile ? 1 : 0);
        rawAttentive.set(0);
        rawPuzzled.set(wantsSmile ? 0 : 1);
      } else {
        rawMood.set(wantsSmile ? 1 : 0);
        rawAttentive.set(0);
        rawPuzzled.set(0);
      }
    };

    smilingRef.current = smiling;
    propExpressionRef.current = expression;
    reducedRef.current = reduced;

    // On first mount the smile is held for a beat, then relaxes: a greeting.
    const settle = window.setTimeout(resolve, lastInput.current === 0 ? 1100 : 0);

    const onMood = (e: Event) => {
      navSmileRef.current = Boolean((e as CustomEvent<boolean>).detail);
      resolve();
    };
    const onExpression = (e: Event) => {
      eventExpressionRef.current = (e as CustomEvent<AvatarExpression>).detail ?? null;
      resolve();
    };
    window.addEventListener("avatar:mood", onMood);
    window.addEventListener("avatar:expression", onExpression);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("avatar:mood", onMood);
      window.removeEventListener("avatar:expression", onExpression);
    };
  }, [smiling, expression, reduced, rawMood, rawAttentive, rawPuzzled]);

  /* --- gaze: cursor, pinned targets, keyboard activity ------------------- */

  useEffect(() => {
    if (reduced) {
      // Centre everything and stop. No listeners, no loops.
      rawIdleAmp.set(0);
      rawPupilX.set(0);
      rawPupilY.set(PUPIL_Y_BIAS);
      rawHeadX.set(0);
      rawHeadY.set(0);
      rawHeadRotate.set(0);
      return;
    }

    lastInput.current = performance.now() - IDLE_AFTER_MS + 600;

    // A pinned target (a hovered nav item, the chat caret) outranks the
    // cursor, so the head commits to it instead of drifting with the pointer.
    let pinned: { x: number; y: number } | null = null;

    const orient = (px: number, py: number, gain: number) => {
      const el = rootRef.current;
      if (!el) return;
      lastInput.current = performance.now();
      rawIdleAmp.set(0);

      const rect = el.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height * 0.4;

      const nx = clamp((px - originX) / (window.innerWidth * 0.42), -1, 1);
      const ny = clamp((py - originY) / (window.innerHeight * 0.5), -1, 1);

      // Ranges are in artwork units, on the 1000-wide canvas.
      const vGain = ny < 0 ? PUPIL_Y_GAIN_UP : PUPIL_Y_GAIN_DOWN;
      rawPupilX.set(nx * 14 * gain);
      rawPupilY.set(ny * vGain * gain + PUPIL_Y_BIAS);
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

    // Typing counts as activity: it holds the idle loop off without moving
    // the gaze anywhere new.
    const onKey = () => {
      lastInput.current = performance.now();
      rawIdleAmp.set(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("avatar:look", onLook);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("avatar:look", onLook);
    };
  }, [reduced, rawPupilX, rawPupilY, rawHeadX, rawHeadY, rawHeadRotate, rawIdleAmp]);

  /* --- blinking: irregular, like a person ---------------------------------- */

  useEffect(() => {
    if (reduced) {
      blink.set(0);
      return;
    }
    let timer = 0;
    let stopped = false;
    const next = () => {
      const wait = BLINK_MIN_MS + Math.random() * (BLINK_MAX_MS - BLINK_MIN_MS);
      timer = window.setTimeout(() => {
        if (stopped) return;
        // Shut fast, open a little slower.
        animate(blink, [0, 1, 0], { duration: 0.17, times: [0, 0.4, 1], ease: "easeInOut" });
        next();
      }, wait);
    };
    next();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [reduced, blink]);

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
          {/* Solid at the centre, fading to nothing well before its own
              edge — a hard-edged disc read as a pasted patch; this blends
              into the hand-drawn sclera shading around it instead. */}
          <radialGradient id="av-iris-halo">
            <stop offset="45%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="78%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* torso — trails the head, with the breathing nested inside so the
            two transforms compose instead of fighting */}
        <motion.g
          style={{
            x: bodyXFinal,
            y: bodyYFinal,
            rotate: bodyRotateFinal,
            transformOrigin: "500px 1200px",
          }}
        >
          <motion.g style={{ y: breathY, scaleY: breathScale, originX: 0.5, originY: 1 }}>
            {/* Lowered 8 units from the art's own position for a longer neck.
                The body's neck is extended upward behind the chin by the build
                (see "join the neck" in scripts/build-avatar.mjs), so the two
                layers still overlap even when the head lifts. */}
            <image href="/avatar/body.webp" x="0" y="8" width="1000" height="1200" />
          </motion.g>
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

          <motion.g style={{ y: browLeftY, rotate: browLeftRotate, originX: 0.5, originY: 0.5 }}>
            <BrowLeft />
          </motion.g>
          <motion.g style={{ y: browRightY, rotate: browRightRotate, originX: 0.5, originY: 0.5 }}>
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
