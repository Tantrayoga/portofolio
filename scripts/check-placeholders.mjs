/**
 * Lists every [PLACEHOLDER] still present in the site's data, with the file
 * and line it is on. Exits 0 either way: placeholders are allowed to ship, the
 * point is that none of them is ever forgotten.
 *
 * Run with: npm run check:placeholders
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILES = ["lib/content.ts", "lib/architecture.ts", "lib/media.ts"];
const PATTERN = /\[[A-Z][A-Z0-9_]*(?::[^\]]*)?\]/g;

const found = new Map();
for (const file of FILES) {
  let source;
  try {
    source = readFileSync(join(ROOT, file), "utf8");
  } catch {
    continue;
  }
  source.split("\n").forEach((line, index) => {
    // Skip comment lines: they describe placeholders rather than use them.
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
    for (const match of line.matchAll(PATTERN)) {
      const token = match[0];
      if (!found.has(token)) found.set(token, []);
      found.get(token).push(`${file}:${index + 1}`);
    }
  });
}

if (found.size === 0) {
  console.log("No placeholders left. Everything is filled in.");
} else {
  console.log(`${found.size} placeholder${found.size === 1 ? "" : "s"} still to fill:\n`);
  for (const [token, places] of found) {
    console.log(`  ${token}`);
    for (const place of places) console.log(`      ${place}`);
  }
}
