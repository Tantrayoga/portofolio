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

for (const [name, { file, shiftSkin }] of Object.entries(LAYERS)) {
  // Rendered across the full canvas, so every layer shares one coordinate
  // space and needs no positioning — they simply stack.
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}</style>${svgOf(paths(file, { shiftSkin }))}`,
  );
  await page.waitForTimeout(250);
  const png = await page.screenshot({ omitBackground: true });
  const dest = join(PUBLIC, `${name}.webp`);
  await sharp(png).webp({ quality: 90, effort: 6, alphaQuality: 100 }).toFile(dest);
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
