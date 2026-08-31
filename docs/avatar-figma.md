# Drawing the avatar in Figma

Everything below exists so your artwork drops into the existing motion system
without rewiring. The animation code doesn't change — only the shapes do.

## 1. Set up the frame

Create a frame exactly **400 × 480** and name it `avatar`.

That's the coordinate space the whole motion layer thinks in. You don't have to
hit my exact landmark positions — I read the real coordinates out of your SVG
and update the constants. But keep the proportions close to this, or the head
turn will look like it's pivoting around the wrong point:

| Landmark | Roughly |
|---|---|
| Top of hair | y ≈ 62 |
| Eye centres | y ≈ 206, at x ≈ 166 and x ≈ 234 |
| Nose tip | y ≈ 240 |
| Mouth | y ≈ 258 |
| Chin | y ≈ 300 |
| Shoulders start | y ≈ 330 |
| Bottom of frame | y = 480 (torso runs off the edge) |

The avatar renders in a square box, so it's centred with a little space either
side. Draw to the full 400 wide and let the shoulders run off the bottom.

## 2. Layers that must be separate

Anything that moves independently has to be its own layer. **Name them exactly
like this** — Figma can write layer names into the SVG as ids, which is how I
find each piece.

```
hair-back           behind the head
neck
shirt               body, collar, placket, buttons, pocket
face
ears
brow-left
brow-right
eye-left            group containing:
  eye-white-left
  iris-left           ← these three move together with the cursor
  pupil-left
  highlight-left
  lid-lower-left      ← lifts when smiling
eye-right           same five, mirrored
nose
mouth-neutral       resting mouth
mouth-smile         drawn separately, same position — I crossfade them
hair-front          fringe, over the face
```

Two that catch people out:

- **`mouth-neutral` and `mouth-smile` are two separate drawings** stacked in the
  same place. I fade between them. Don't try to make one mouth that changes.
- **`hair-front` sits above the face**, `hair-back` below it. The head is
  sandwiched between them, which is what lets it turn.

You don't need to draw eyelids for blinking — I generate those from the eye
shape.

## 3. What exports cleanly, and what doesn't

**Fine:**
- Pen tool paths, ellipses, rectangles
- Linear and radial gradients (they become real SVG gradients)
- Strokes, including round caps
- Boolean operations — they flatten into one path
- Opacity on layers and fills

**Avoid:**
- **Drop shadows and layer blur** — these export as SVG filters, which are slow
  and can't be animated. Draw shadows as soft shapes with low opacity instead,
  the way the current parts do.
- **Images or textures** — they'd embed as base64 and bloat the file. Keep it
  vector.
- **Text** — if you want the "AP" on the pocket, right-click → *Outline text*
  before exporting.
- **Very high path counts.** A few hundred points total is fine; ten thousand
  will hurt. If a shape has more nodes than it needs, simplify it.

## 4. Export

**Quickest:** right-click the frame → **Copy/Paste as** → **Copy as SVG**. The
code lands on your clipboard and can be pasted straight into chat. No files.

**Proper export:** select the `avatar` frame, then in the right panel:

1. Scroll to the **Export** section, click **+**
2. Change the format dropdown from `PNG` to **SVG**
3. Click the **`⋯`** next to it and tick:
   - ☑︎ **Include "id" attribute** ← the important one; it carries your layer
     names into the file so I can find each part
   - ☑︎ Outline text (if you used any)
   - ☐ Simplify stroke (leave off — it can distort round caps)
4. **Export avatar**

### Can I use an image instead of drawing?

SVG does support raster via `<image>`, and Figma will embed one automatically
if your frame contains a bitmap. For this avatar it mostly doesn't work:

- **The head can't turn.** Rotating a raster face reads as rotating a photo,
  not as a head turning. This is why the rendered character PNG wasn't used.
- **No pupil tracking, no blink, no smile** — all baked into the pixels.
- **Weight**: a retina PNG inlined as base64 runs to hundreds of KB against
  roughly 6KB of paths.
- It blurs when scaled; vector doesn't.

**Where it is reasonable:** a hybrid — raster for parts that never deform,
vector for parts that animate. Hair as an image with a vector face and eyes,
for instance. Seams can show when the head turns, but it's workable if you'd
rather paint the hair than draw it. Tell me if you go this route and I'll
handle the layering.

Drawing with the pen tool gives you vector automatically. You only get raster
if you *place* a PNG or JPG into the frame.

## 5. What to send me

Just the file. Either:

- Drop it at `docs/avatar-source.svg` in the repo and tell me it's there, or
- Send me the `.svg`, or a Figma share link with view access

If something didn't export the way you wanted, send the `.fig` too and I can
look at the structure.

**Don't worry about:** gradient ids (Figma names them `paint0_linear_…` and
they'd collide with other SVGs on the page — I rename them), file size, or
formatting. I handle all of that.

## 6. What happens next

I split your SVG into the five part files, namespace the ids, and reconnect the
animated pieces. What keeps working with no effort from you:

- Head turning toward the cursor, eyes leading and the head following
- Pupils tracking, clipped so they can't leave the eye
- Blinking, and the lower-lid squint when smiling
- Brows lifting on a smile
- Mouth crossfading neutral → smile when the chat box is hovered
- Breathing on the torso
- The glance when a nav item is hovered
- Everything freezing under `prefers-reduced-motion`

If a part is missing or named differently I'll just ask, rather than guessing.

## 7. Sanity check before you send

Zoom your Figma frame to about 600px tall and look at it there. Every flaw in
my versions was invisible at the 130px size it actually renders at and obvious
at 600. Specifically check:

- The hairline isn't a wavy scalloped edge
- No hair shapes lying on top of the forehead as translucent slivers
- The eyes aren't so narrow the character changes
- There's no gap between the chin and the collar
