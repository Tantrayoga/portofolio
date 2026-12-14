/**
 * Placeholders: values the owner still has to supply.
 *
 * Written as `[UPPER_SNAKE]` or `[UPPER_SNAKE: free-text hint]`. They are
 * allowed anywhere a string is, so a number that has not been measured shows
 * up on the page as an obvious token instead of an invented figure. This file
 * has no dependencies, so client components can use it without pulling in the
 * validator.
 *
 * `npm run check:placeholders` lists every one still in the data.
 */
export const PLACEHOLDER_SOURCE = "\\[[A-Z][A-Z0-9_]*(?::[^\\]]*)?\\]";

const EXACT = new RegExp(`^${PLACEHOLDER_SOURCE}$`);

/** True when the whole value is one placeholder. */
export function isPlaceholder(value: string | null | undefined): boolean {
  return typeof value === "string" && EXACT.test(value.trim());
}

/** True when the value contains a placeholder anywhere. */
export function hasPlaceholder(value: string): boolean {
  return new RegExp(PLACEHOLDER_SOURCE).test(value);
}

/** Splits text into plain runs and placeholder tokens, in order. */
export function splitPlaceholders(value: string): { text: string; placeholder: boolean }[] {
  const out: { text: string; placeholder: boolean }[] = [];
  const re = new RegExp(PLACEHOLDER_SOURCE, "g");
  let last = 0;
  for (const match of value.matchAll(re)) {
    const at = match.index ?? 0;
    if (at > last) out.push({ text: value.slice(last, at), placeholder: false });
    out.push({ text: match[0], placeholder: true });
    last = at + match[0].length;
  }
  if (last < value.length) out.push({ text: value.slice(last), placeholder: false });
  return out;
}
