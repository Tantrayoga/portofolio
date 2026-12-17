/**
 * Builds the avatar from the hand-drawn source art.
 *
 *   art/avatar/*.svg  ->  public/avatar/*.webp        heavy layers
 *                     ->  components/avatar/parts/art.tsx   animated features
 *
 * Run with: npm run build:avatar
 *
 * Why the split. The source files are auto-traced paintings: 11MB raw, and
 * still 1.5MB after svgo. Point simplification and colour-layer merging were
 * both tried and both visibly damage the art, because traced regions tile
 * against each other and any change opens gaps. But the four heavy layers only
 * ever move rigidly, which a raster handles perfectly — so they ship as WebP
 * at 214KB. Only the small features that must move relative to the head stay
 * vector, and those are a few KB each.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { optimize } from "svgo";
import sharp from "sharp";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "art/avatar");
const PUBLIC = join(ROOT, "public/avatar");
const ART_TSX = join(ROOT, "components/avatar/parts/art.tsx");

/** The art's own canvas. Every part was drawn on it, so they already align. */
const VIEWBOX = { w: 1000, h: 1200 };
/** 2x the largest size the avatar renders at. */
const RASTER = { w: 800, h: 960 };

/*
  The neck arrives in two halves from two files, and they were traced with
  different colour casts: the head's neck reads olive, the body's pink. Sampled
  base tones were #997352 and #a87d65, so the body's skin is shifted by this
  delta. Applied uniformly, which moves the base tone while leaving the
  light-to-dark relationship inside the body untouched.
*/
const NECK_DELTA = [-15, -10, -19];

const rgb = (h) => {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const hex = (p) => "#" + p.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
/** Skin is warm: red clearly above blue. Cloth and hair are not. */
const isSkin = (c) => { const [r, , b] = rgb(c); return r - b > 25; };

const svgoConfig = {
  multipass: true,
  floatPrecision: 1,
  plugins: [
    // svgo 4 keeps viewBox by default; merging paths would shuffle colours
    // between the traced layers, so it stays off.
    { name: "preset-default", params: { overrides: { mergePaths: false } } },
    "removeDimensions",
  ],
};

/** Path tags with the leading white full-canvas background rect removed. */
function paths(file, { shiftSkin = false } = {}) {
  const raw = readFileSync(join(SRC, file), "utf8");
  const out = optimize(raw, svgoConfig).data;
  const tags = (out.match(/<path\b[^>]*\/>/g) || []).slice(1);
  if (!shiftSkin) return tags;
  return tags.map((t) =>
    t.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,6})"/g, (m, attr, colour) =>
      isSkin(colour) ? `${attr}="${hex(rgb(colour).map((v, i) => v + NECK_DELTA[i]))}"` : m,
    ),
  );
}

const svgOf = (tags) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX.w} ${VIEWBOX.h}" width="${RASTER.w}" height="${RASTER.h}">${tags.join("")}</svg>`;

/* --- 1. rasterise the heavy layers ------------------------------------- */

const LAYERS = {
  body: { file: "Body.svg", shiftSkin: true },
  "hair-back": { file: "Hair back.svg" },
  head: { file: "Head only.svg" },
  "hair-front": { file: "Hair front.svg" },
};

mkdirSync(PUBLIC, { recursive: true });
const browser = await chromium.launch();
const page = await (await browser.newContext({
  viewport: { width: RASTER.w, height: RASTER.h },
  deviceScaleFactor: 1,
})).newPage();

const rasters = {};
for (const [name, { file, shiftSkin }] of Object.entries(LAYERS)) {
  // Rendered across the full canvas, so every layer shares one coordinate
  // space and needs no positioning — they simply stack.
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}</style>${svgOf(paths(file, { shiftSkin }))}`,
  );
  await page.waitForTimeout(250);
  const png = await page.screenshot({ omitBackground: true });
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  rasters[name] = { d: data, w: info.width, h: info.height };
}

/* --- 1b. join the neck --------------------------------------------------

  The neck is split across two layers that move independently: the head lifts
  up to 26 units when the cursor is at the top, the torso only ~4. Two things
  showed as white between them:
    - the traced art has a faint, near-white fringe at the bottom of the head's
      neck and the top of the body's, plus pin-hole gaps inside the neck where
      traced regions don't quite tile;
    - the body's neck stopped just under the chin, so a lifted head opened a
      gap straight onto the page.
  So: fill the pin-holes, trim the fringes, feather the head's neck into the
  body, and grow the body's neck upward (hidden behind the chin at rest),
  shading it from the body's skin tone into the head's so a lifted head still
  meets skin of its own colour. All in raster pixels (800x960). */

const NECK_EXT = 72; // px the body's neck grows upward (90 art units)
const NECK_FEATHER = 8; // px over which the head's neck fades into the body
const MIN_NECK = 100; // px: a row narrower than this is fringe, not neck

const at = (L, x, y) => (y * L.w + x) * 4;
/** First and last solid pixel on a row, or null. */
function solidSpan(L, y) {
  let a = -1, b = -1;
  for (let x = 0; x < L.w; x++) if (L.d[at(L, x, y) + 3] > 200) { if (a < 0) a = x; b = x; }
  return a < 0 || b - a < MIN_NECK ? null : [a, b];
}
/** Make every pixel inside the neck's outline opaque, blending a pin-hole with the pixel above it. */
function fillPinholes(L, y0, y1) {
  for (let y = Math.max(1, y0); y <= y1; y++) {
    const s = solidSpan(L, y);
    if (!s) continue;
    for (let x = s[0] + 2; x <= s[1] - 2; x++) {
      const i = at(L, x, y), u = at(L, x, y - 1), a = L.d[i + 3] / 255;
      if (a === 1) continue;
      for (let c = 0; c < 3; c++) L.d[i + c] = Math.round(L.d[i + c] * a + L.d[u + c] * (1 - a));
      L.d[i + 3] = 255;
    }
  }
}

/** The trace left a pale grey rim down the neck's sides, where the white
    background bled in. Repaint any non-skin pixel near either edge with the
    nearest skin pixel inward on its row. */
function cleanRim(L, y0, y1, depth = 14) {
  // warm relative to its own brightness: pale greys that merely lean warm fail
  const skinAt = (i) => (L.d[i] - L.d[i + 2]) / Math.max(1, L.d[i]) >= 0.28;
  for (let y = y0; y <= y1; y++) {
    const s = solidSpan(L, y);
    if (!s) continue;
    for (const [from, step] of [[s[0] - 2, 1], [s[1] + 2, -1]]) {
      let src = -1;
      for (let x = from; Math.abs(x - from) <= depth + 8; x += step)
        if (L.d[at(L, x, y) + 3] === 255 && skinAt(at(L, x, y))) { src = at(L, x, y); break; }
      if (src < 0) continue;
      for (let x = from; Math.abs(x - from) <= depth; x += step) {
        const i = at(L, x, y);
        if (i === src) break;
        if (L.d[i + 3] > 0 && !skinAt(i)) for (let c = 0; c < 3; c++) L.d[i + c] = L.d[src + c];
      }
    }
  }
}

{
  const head = rasters.head, body = rasters.body;

  // head: lowest solid neck row, then clear the fringe below it
  let hb = head.h - 1;
  while (hb > 0 && !solidSpan(head, hb)) hb--;
  const [ha0, ha1] = solidSpan(head, hb);
  for (let y = hb + 1; y < head.h; y++)
    for (let x = ha0 - 4; x <= ha1 + 4; x++) head.d[at(head, x, y) + 3] = 0;
  fillPinholes(head, hb - 60, hb);
  cleanRim(head, hb - 60, hb);
  // sample the head's neck colour above the feather, before fading it
  const headRef = hb - NECK_FEATHER;
  const headSpan = solidSpan(head, headRef);
  const headPx = (x) => at(head, Math.min(headSpan[1], Math.max(headSpan[0], x)), headRef);
  const headTone = (x) => [0, 1, 2].map((c) => head.d[headPx(x) + c]);
  // Feather the middle only: the head can shift sideways past the body's
  // neck, and a faded edge there would show the page through it.
  for (let k = 0; k < NECK_FEATHER; k++) {
    const y = hb - k, keep = (k + 1) / (NECK_FEATHER + 1);
    for (let x = ha0; x <= ha1; x++) {
      const inner = Math.min(1, Math.max(0, (Math.min(x - ha0, ha1 - x) - 8) / 24));
      const i = at(head, x, y) + 3;
      head.d[i] = Math.round(head.d[i] * (1 - inner * (1 - keep)));
    }
  }

  // body: first solid neck row, two rows in to skip the fringe, then clear above it
  let bt = 0;
  while (bt < body.h && !solidSpan(body, bt)) bt++;
  const ref = bt + 2;
  fillPinholes(body, ref, ref + 30);
  cleanRim(body, ref, ref + 12);
  const [b0, b1] = solidSpan(body, ref);
  for (let y = 0; y < ref; y++)
    for (let x = b0 - 6; x <= b1 + 6; x++) body.d[at(body, x, y) + 3] = 0;

  // grow it upward, narrowing to the head's neck and shading into its tone.
  // The source row is blurred sideways first, or copying one row upward
  // leaves vertical streaks.
  const R = 8, refTone = [];
  for (let x = b0; x <= b1; x++) {
    const acc = [0, 0, 0];
    let n = 0;
    for (let k = Math.max(b0 + 3, x - R); k <= Math.min(b1 - 3, x + R); k++, n++)
      for (let c = 0; c < 3; c++) acc[c] += body.d[at(body, k, ref) + c];
    refTone[x - b0] = acc.map((v) => v / Math.max(1, n));
  }
  const smooth = (t) => t * t * (3 - 2 * t);
  for (let k = 1; k <= NECK_EXT; k++) {
    const y = ref - k, t = smooth(k / NECK_EXT);
    const left = b0 + (headSpan[0] - b0) * t, right = b1 + (headSpan[1] - b1) * t;
    for (let x = Math.floor(left); x <= Math.ceil(right); x++) {
      const cover = Math.min(1, x + 1 - left, right + 1 - x);
      if (cover <= 0) continue;
      const i = at(body, x, y), src = refTone[Math.min(b1, Math.max(b0, x)) - b0], h = headTone(x);
      for (let c = 0; c < 3; c++) body.d[i + c] = Math.round(src[c] * (1 - t) + h[c] * t);
      body.d[i + 3] = Math.round(255 * cover);
    }
  }
}

for (const [name, { d, w, h }] of Object.entries(rasters)) {
  const dest = join(PUBLIC, `${name}.webp`);
  await sharp(d, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 90, effort: 6, alphaQuality: 100 })
    .toFile(dest);
  console.log(`  ${name.padEnd(12)} ${(readFileSync(dest).length / 1024).toFixed(0)}KB`);
}

/* --- 2. sample the skin above the eyes, for the blink lid --------------- */

const { data, info } = await sharp(join(PUBLIC, "head.webp")).ensureAlpha().raw()
  .toBuffer({ resolveWithObject: true });
const px = (x, y) => {
  const X = Math.round((x / VIEWBOX.w) * info.width);
  const Y = Math.round((y / VIEWBOX.h) * info.height);
  const i = (Y * info.width + X) * info.channels;
  return [data[i], data[i + 1], data[i + 2], data[i + 3]];
};
const samples = [px(416, 442), px(586, 440), px(500, 430)].filter((p) => p[3] > 200);
const SKIN = hex(
  (samples.length ? samples : [[222, 178, 148, 255]])
    .reduce((a, p) => a.map((v, i) => v + p[i]), [0, 0, 0, 0])
    .slice(0, 3)
    .map((v) => v / (samples.length || 1)),
);

/* --- 3. emit the vector features --------------------------------------- */

const toJsx = (t) =>
  t.replace(/fill-rule=/g, "fillRule=")
    .replace(/clip-rule=/g, "clipRule=")
    .replace(/stroke-linejoin=/g, "strokeLinejoin=")
    .replace(/stroke-linecap=/g, "strokeLinecap=")
    .replace(/stroke-width=/g, "strokeWidth=");
const group = (tags) => tags.map(toJsx).join("\n      ");

// The iris is dark and warm; the neutral dark greys are lashes, and those stay
// put with the sclera rather than tracking the cursor.
const isIris = (t) => {
  const m = t.match(/fill="(#[0-9a-fA-F]{3,6})"/);
  if (!m) return false;
  const c = rgb(m[1]);
  return lum(c) < 110 && c[0] - c[2] > 15;
};
const eye = (file) => {
  const t = paths(file);
  return { iris: group(t.filter(isIris)), sclera: group(t.filter((x) => !isIris(x))) };
};
const L = eye("left eye.svg"), R = eye("right eye.svg");

const fn = (name, body) => `export function ${name}() {\n  return (\n    <>\n      ${body}\n    </>\n  );\n}\n`;

writeFileSync(
  ART_TSX,
  `/*
  GENERATED FILE — do not edit by hand.
  Rebuild with: npm run build:avatar

  The heavy layers live in public/avatar as WebP; see scripts/build-avatar.mjs
  for why. These are the features that must move relative to the head, so they
  stay vector. Each eye is split by colour: dark warm tones are the iris and
  translate with the cursor, everything else is the sclera and stays put.
*/

/** Skin tone sampled from head.webp above the eyes, for the blink lid. */
export const SKIN = "${SKIN}";

${fn("Nose", group(paths("Nose.svg")))}
${fn("BrowLeft", group(paths("Left eyebrow.svg")))}
${fn("BrowRight", group(paths("right eyebrow.svg")))}
${fn("MouthNeutral", group(paths("Plain mouth.svg")))}
${fn("MouthSmile", group(paths("Smile Mouth.svg")))}
${fn("EyeLeftSclera", L.sclera)}
${fn("EyeLeftIris", L.iris)}
${fn("EyeRightSclera", R.sclera)}
${fn("EyeRightIris", R.iris)}`,
);

await browser.close();
console.log(`  art.tsx      ${(readFileSync(ART_TSX).length / 1024).toFixed(0)}KB   skin ${SKIN}`);
console.log("avatar built.");
