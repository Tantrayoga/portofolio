# Prompt: rebuild the avatar parts

Copy the block below into a coding AI. It carries the full contract, so the
output drops into `components/avatar/parts/` without any rewiring.

Attach your reference images alongside it — the face close-up, the hair
close-up, and the clothing close-up.

---

## The prompt

> You are writing hand-authored inline SVG inside React (TypeScript) components
> for an animated avatar. I will attach reference images. Match them closely.
>
> **Canvas.** Every part is drawn in one shared coordinate space:
> `viewBox="0 0 400 480"`. Do not emit `<svg>` or `<defs>` wrappers in the part
> files — only the shapes. These landmarks are fixed and other code depends on
> them:
>
> | Landmark | Coordinate |
> |---|---|
> | Head (hair top → chin) | y 62 → 300 |
> | Eye centres | x 166 and x 234, y 206 |
> | Eye width | about 48 wide, 40 tall |
> | Brows | y 164 → 190 |
> | Nose tip | y ≈ 240 |
> | Mouth centre | y ≈ 258 |
> | Neck | y 282 → 340 |
> | Shoulders begin | y ≈ 330 |
>
> **Files to produce.** Each exports plain functions returning SVG fragments:
>
> ```
> defs.tsx    AvatarDefs()                     gradients + clipPaths
> hair.tsx    HairBack()  HairFront()
> face.tsx    Face()  Ears()  Nose()
> eyes.tsx    Eye({cx, clipId, pupilX, pupilY, lidRise, blink})  Brows({lift})
> mouth.tsx   Mouth({neutral, smile})  Torso()
> ```
>
> **Animated props** are Framer Motion `MotionValue<number>`. Apply them with
> `motion.g` / `motion.path` via `style`:
> - `Eye`: `pupilX`/`pupilY` translate the iris group; `lidRise` lifts the lower
>   lid on a smile; `blink` is a CSS animation string on the blink lid.
>   `Eye` is drawn once and mirrored by `cx`, so derive all geometry from `cx`.
> - `Brows`: `lift` translates the whole group on y.
> - `Mouth`: `neutral` and `smile` are opacities on two separate shapes —
>   crossfade them, never morph one path into the other.
>
> **Structural requirements**
> - The iris/pupil/highlight group must sit inside `<clipPath>` so pupils cannot
>   leave the eye when tracking hits its limit. Keep the ids `av-eyeL`/`av-eyeR`.
> - Prefix every gradient and clipPath id with `av-` — ids are global and would
>   otherwise collide with other SVGs on the page.
> - Hair is two pieces, `HairBack` and `HairFront`, because the head renders
>   between them.
> - Animate nothing yourself. Emit static shapes; the motion layer is separate.
>
> **Palette** (use these exact gradient ids so the parts stay consistent):
>
> ```
> av-skin        #f4cbac → #e8b291 → #d0906f   light peach, warm
> av-skin-deep   #d69a79 → #bd7d5c             neck, under-chin
> av-hair        #584636 → #3d3025 → #261d16   dark brown, warm mids
> av-hair-hi     #7a6450 → transparent          crown sheen
> av-shirt       #565a61 → #3c4046             charcoal
> av-iris        #8a5a37 → #5e3b22 → #33200f   warm brown
> ```
>
> Light falls from the upper left. Use gradients and soft shadow shapes for
> form — flat fills read as stickers.
>
> **Avoid these four failure modes.** I hit every one of them:
>
> 1. **Scalloped hair.** A silhouette built from repeated rounded tufts reads as
>    a cloud or a wig. Make the back a smooth dome and put the irregularity in
>    the fringe only.
> 2. **Shard locks.** Lock shapes drawn *across* the forehead read as
>    translucent glass lying on skin. Every lock must stay above the hairline,
>    as tonal variation inside the hair mass.
> 3. **A wavy hairline.** An undulating hairline edge reads as decoration. Make
>    the hairline a clean arc; irregularity belongs to the lock tips above it.
> 4. **Vertical locks.** Hair that hangs straight down reads as fangs. Locks
>    sweep *diagonally* out of a part — flow direction is what makes drawn hair
>    read as hair.
>
> **Also true of the reference, and easy to miss**
> - Eyes are large and round with a dark limbal ring and a strong highlight at
>   the upper left. Narrow eyes change the character completely.
> - Brows are thick at the inner end, arc upward, and taper outward.
> - The nose is understated: a soft shadow and two nostrils, little more.
> - Lips are small and pink with a cupid's bow.
> - The garment is a **collared button-up**, not a t-shirt: pointed collar
>   flaps, a buttoned placket down the centre, and a chest pocket.
>
> Output the five files complete, as TypeScript React. Comment only where a
> choice is non-obvious.

---

## Checking the result

Render it large before judging — flaws that vanish at 130px are obvious at 600px:

```bash
npm run dev
```

Then in the browser console on the homepage:

```js
const svg = document.querySelector("svg[role=img]");
document.body.innerHTML = "";
document.body.style.cssText =
  "margin:0;display:flex;align-items:center;justify-content:center;height:100vh;background:#f6f7f9";
const wrap = document.createElement("div");
wrap.style.cssText = "width:600px;height:720px";
wrap.appendChild(svg);
document.body.appendChild(wrap);
```

## Drawing it by hand instead

If you'd rather draw than prompt: make a 400×480 frame in Figma, keep the
landmarks above, and put each part on its own layer. Then:

```bash
npx svgo drawing.svg                                   # shrink the paths
npx @svgr/cli --typescript drawing.svg > part.tsx      # SVG → React
```

Split the result into the five files, keeping the export names and props.
