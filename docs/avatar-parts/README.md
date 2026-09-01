# Drop your part SVGs here

One file per part, named exactly as below. Not every file is required — send
what you have and I'll keep the current drawing for anything missing.

```
hair-front.svg      fringe / top, sits over the face
hair-back.svg       the mass behind the head
face.svg            head shape, with or without ears
ears.svg            only if drawn separately from the face
brow-left.svg       or brows.svg if both are in one file
brow-right.svg
eye-left.svg        white + iris + pupil + highlight
eye-right.svg
nose.svg
mouth-neutral.svg   resting
mouth-smile.svg     smiling
shirt.svg           collared shirt, collar, placket, buttons, pocket
neck.svg            only if separate from the shirt
```

## What I do with them

Each part will be in its own coordinate space at whatever size it was drawn.
That's expected — I normalise everything into the shared 400x480 space, place
each part at its landmark, namespace the gradient ids so they can't collide,
and reconnect the animated pieces.

## What doesn't matter

Scale, position, canvas size, gradient id names, file size, formatting,
leftover Figma or Canva wrapper groups. All handled on import.

## What does matter

- **Mouths are two separate files.** They get crossfaded, not morphed.
- **Hair is two files**, front and back. The head renders between them, which
  is what lets it turn.
- **Inside an eye, keep the iris/pupil/highlight as their own shapes** rather
  than flattened into one path. They have to move independently of the white.
- **No raster.** If a file contains an embedded `<image>`, it can't turn or
  animate — tell me and we'll work out a hybrid.
