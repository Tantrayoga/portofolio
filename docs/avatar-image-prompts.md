# Generating avatar parts with an image model

For Google AI Studio (Gemini), or any image model that accepts a reference
image. Written to feed the Figma → SVG route in `avatar-figma.md`.

## Read this first — two things that decide whether it works

**1. Generate parts together, not separately.** Ten independent calls give you
ten slightly different characters: the skin drifts, the light moves, the line
weight changes. Either generate one sheet containing every part, or attach the
master character image to every follow-up call so the model has something to
match.

**2. Ask for flat, cel-shaded art — not a 3D render.** Auto-tracing a soft-shaded
render produces hundreds of overlapping paths and gradient meshes; the result is
heavy, ugly to edit, and slow. Flat art with a limited palette traces into clean
shapes you can actually work with. This is the single most important word in the
prompts below.

## The style block

Paste this into **every** prompt. Consistency comes from repeating it verbatim.

```
STYLE: Flat vector illustration, cel-shaded with hard-edged shadow shapes.
Limited palette — at most 3 tones per element (base, shadow, highlight). No
gradients, no soft blur, no ambient occlusion, no photorealism. Clean crisp
edges suitable for vector tracing. Orthographic front view, no perspective, no
foreshortening. Even frontal lighting with a soft key from the upper left.
Solid flat #00FF00 background, nothing else in frame. No text, no labels, no
arrows, no annotations, no watermarks, no drop shadow on the background.

CHARACTER: Young Southeast Asian man, early twenties. Warm light-peach skin
(#f4cbac highlight, #e8b291 mid, #d0906f shadow). Thick dark brown hair
(#584636 light, #3d3025 mid, #261d16 dark), textured and slightly tousled,
volume on top, swept from a part slightly left of centre. Large warm brown
almond eyes (#8a5a37 iris with a darker #33200f rim), thick dark brows that are
heavy at the inner end and taper outward with a gentle arch. Small understated
nose. Small pink lips with a defined cupid's bow. Friendly, calm expression.
```

The `#00FF00` background is deliberate — a saturated green nothing else in the
image uses, so background removal is one click.

---

## Step 1 — the master character

Do this first. Everything else references it.

> [STYLE BLOCK]
>
> Draw the full character from the waist up, facing directly forward, centred in
> a 5:6 portrait frame. He wears a charcoal grey collared button-up shirt with
> pointed collar flaps, a buttoned placket down the centre, and a chest pocket
> on his left side. Arms at his sides, out of frame. Head, hair, face and torso
> all visible. Neutral friendly expression, mouth closed with a slight smile.

Keep the best result. **Attach it to every prompt below.**

---

## Step 2 — the parts sheet

One image, every part, all consistent because they were drawn together. This is
the efficient route and I recommend it over the individual prompts.

> [STYLE BLOCK]
>
> Using the attached character as the exact reference, draw a parts sheet: the
> same character's components laid out separately on one flat #00FF00
> background, arranged in a grid with clear space between them, each fully
> isolated and not touching any other:
>
> 1. Hair — the full hairstyle alone, as if lifted off the head, front view
> 2. Hair — the back mass alone, the portion that sits behind the head
> 3. Bare head and face — no hair, no eyebrows, no eyes, no mouth; just the
>    head shape, ears, nose and neck
> 4. Left eyebrow and right eyebrow, separately
> 5. Left eye and right eye, separately — white, iris, pupil, highlight
> 6. Nose alone
> 7. Mouth, closed and neutral
> 8. Mouth, smiling — same mouth, wider, corners raised
> 9. The charcoal collared shirt alone, no body inside it
>
> Every part at the same scale as it appears on the character. Orthographic
> front view. No labels, no numbers, no text of any kind.

If the model crowds them or adds labels, ask again for fewer parts per sheet —
two or three at a time works more reliably than nine.

---

## Step 3 — individual parts, if you need them

Only worth it when a specific part came out wrong. **Attach the master image
every time.** Each prompt is the style block plus one line:

**Hair, front**
> [STYLE BLOCK] Using the attached character as reference, draw only his
> hairstyle — the front and top, as it appears from the front — isolated on flat
> #00FF00, nothing else in frame. Show the individual locks and their sweep
> direction. No head beneath it.

**Hair, back**
> [STYLE BLOCK] Using the attached character as reference, draw only the back
> mass of his hair — the silhouette that sits behind the head, framing it —
> isolated on flat #00FF00. A simple rounded outer shape, no fringe.

**Bare head**
> [STYLE BLOCK] Using the attached character as reference, draw only his bare
> head and neck — no hair, no eyebrows, no eyes, no mouth. Keep the ears, the
> nose and the head shape. Isolated on flat #00FF00.

**Eyes**
> [STYLE BLOCK] Using the attached character as reference, draw his left eye and
> right eye, large and side by side, isolated on flat #00FF00. Each showing the
> white, the brown iris with its darker rim, the pupil, and a single highlight
> at the upper left. No eyelashes drawn as separate strands, no eyebrows.

**Brows**
> [STYLE BLOCK] Using the attached character as reference, draw his left and
> right eyebrows, separately, large, isolated on flat #00FF00. Thick at the
> inner end, gently arched, tapering outward.

**Mouths**
> [STYLE BLOCK] Using the attached character as reference, draw his mouth twice
> at the same size, side by side, isolated on flat #00FF00: on the left, closed
> and neutral; on the right, the same mouth smiling with the corners raised.
> Both closed-lipped, no teeth.

**Shirt**
> [STYLE BLOCK] Using the attached character as reference, draw only his
> charcoal grey collared button-up shirt, worn on invisible shoulders, from the
> waist up, front view, isolated on flat #00FF00. Pointed collar flaps, a
> buttoned placket down the centre, one chest pocket. No head, neck, hands or
> arms.

---

## Step 4 — converting to SVG

1. **Remove the green background.** remove.bg, or Photoshop/Photopea select-by-
   colour, or Figma's "Remove background" plugin.
2. **Trace to vector.** Pick one:
   - **vectorizer.ai** — best results, paid
   - **Adobe Illustrator** → *Image Trace* → preset *Flat Colour*, then *Expand*
   - **Figma** plugin *Image Tracer*
   - **Inkscape** → *Path → Trace Bitmap* → *Multiple scans: colours*, free
3. **Cut the traced result apart in Figma**, name the layers per
   `avatar-figma.md` §2, and export as one SVG.

**Watch the node count.** After tracing, if a shape has hundreds of points,
simplify it — Illustrator *Object → Path → Simplify*, or Figma's *Simplify*. A
part with 50 clean points beats one with 800.

---

## An honest alternative

Generating parts and tracing them is a lot of steps, and tracing always loses
some fidelity. If the master character in step 1 comes out well, it is usually
faster to **open it in Figma, drop it on a locked background layer, and trace it
by hand with the pen tool** — following the shapes you can see. You get clean
paths, full control, and correct layer names from the start, with no
background-removal or auto-trace stage at all.
