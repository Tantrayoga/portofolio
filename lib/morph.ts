/**
 * Hand-off for the card -> detail shared-element morph.
 *
 * The card records where its image was at the moment of the click; the detail
 * hero reads it once on arrival and then clears it. sessionStorage rather than
 * a module variable so it survives the navigation, and a timestamp so a stale
 * entry (opened in a new tab, restored later) is ignored rather than producing
 * a morph from nowhere.
 */

const KEY = "morph-origin";
const MAX_AGE_MS = 1500;

export type MorphOrigin = {
  slug: string;
  top: number;
  left: number;
  width: number;
  height: number;
  at: number;
};

export function writeMorphOrigin(slug: string, rect: DOMRect) {
  try {
    const payload: MorphOrigin = {
      slug,
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      at: Date.now(),
    };
    sessionStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    // Private mode or storage disabled — the morph is an enhancement.
  }
}

export function readMorphOrigin(slug: string): MorphOrigin | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    const parsed = JSON.parse(raw) as MorphOrigin;
    if (parsed.slug !== slug) return null;
    if (Date.now() - parsed.at > MAX_AGE_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}
