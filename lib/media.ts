/**
 * Media manifest — the single place real assets get wired in.
 *
 * Every slot declares its final aspect ratio and intrinsic dimensions up
 * front, and the placeholder reserves exactly that box. Dropping in a real
 * photo, video or frame sequence is a data change here: set `src` (or
 * `frames`) and the placeholder disappears with zero layout shift.
 *
 * Shoot or crop to the `width x height` given for each slot.
 */

export type Aspect = "16/9" | "3/2" | "4/5" | "1/1" | "21/9";

export const ASPECT_RATIO: Record<Aspect, number> = {
  "16/9": 16 / 9,
  "3/2": 3 / 2,
  "4/5": 4 / 5,
  "1/1": 1,
  "21/9": 21 / 9,
};

type Base = {
  /** Stable id — also the placeholder label. */
  id: string;
  /** Where it appears, for the hand-off table. */
  context: string;
  aspect: Aspect;
  /** Intrinsic size to supply. Height is derived from the aspect. */
  width: number;
  height: number;
  /** Required. Describes content, not "photo of…". */
  alt: string;
  caption?: string;
  /** Sizes attribute — how wide it renders at each breakpoint. */
  sizes: string;
  /** Dominant colour, painted under the image while it decodes. */
  tone?: string;
};

export type ImageSlot = Base & {
  kind: "image";
  /** null until a real asset is dropped in. */
  src: string | null;
};

export type VideoSlot = Base & {
  kind: "video";
  src: string | null;
  /** Still frame shown before play and as the no-video fallback. */
  poster: string | null;
};

export type SequenceSlot = Base & {
  kind: "sequence";
  /** Frame paths in order. Empty until supplied. Keep to tens of frames. */
  frames: string[];
};

export type MediaSlot = ImageSlot | VideoSlot | SequenceSlot;

/* --- About narrative -------------------------------------------------- */

export const aboutMedia: Record<string, MediaSlot> = {
  temanggung: {
    kind: "image",
    id: "about/temanggung",
    context: "About · chapter 01 — sticky media beside the copy",
    aspect: "4/5",
    width: 1200,
    height: 1500,
    src: null,
    alt: "Temanggung — tobacco fields with the volcanoes behind them.",
    caption: "Temanggung, Central Java",
    sizes: "(max-width: 1023px) 100vw, 42vw",
    tone: "#cfd6cd",
  },
  scholarship: {
    kind: "image",
    id: "about/scholarship",
    context: "About · chapter 02 — sticky media beside the copy",
    aspect: "3/2",
    width: 1600,
    height: 1067,
    src: null,
    alt: "The Beasiswa Indonesia Maju cohort, or the acceptance itself.",
    caption: "Beasiswa Indonesia Maju",
    sizes: "(max-width: 1023px) 100vw, 42vw",
    tone: "#d3d8e2",
  },
  toronto: {
    kind: "sequence",
    id: "about/toronto-arrival",
    context: "About · chapter 03 — scroll-scrubbed canvas sequence",
    aspect: "3/2",
    width: 1600,
    height: 1067,
    frames: [],
    alt: "Arriving in Toronto, scrubbed frame by frame as you scroll.",
    caption: "Toronto",
    sizes: "(max-width: 1023px) 100vw, 42vw",
    tone: "#c9d2dd",
  },
  teaching: {
    kind: "image",
    id: "about/teaching",
    context: "About · chapter 04 — sticky media beside the copy",
    aspect: "3/2",
    width: 1600,
    height: 1067,
    src: null,
    alt: "A computational-thinking session with students.",
    caption: "Computational thinking seminars",
    sizes: "(max-width: 1023px) 100vw, 42vw",
    tone: "#dcd6ca",
  },
  building: {
    kind: "video",
    id: "about/building",
    context: "About · chapter 05 — sticky media, muted loop",
    aspect: "16/9",
    width: 1920,
    height: 1080,
    src: null,
    poster: null,
    alt: "Screen capture of something being built end to end.",
    caption: "Bank Rakyat Indonesia, Yogyakarta",
    sizes: "(max-width: 1023px) 100vw, 42vw",
    tone: "#ccd4d9",
  },
  permikato: {
    kind: "image",
    id: "about/permikato",
    context: "About · chapter 06 — sticky media beside the copy",
    aspect: "3/2",
    width: 1600,
    height: 1067,
    src: null,
    alt: "A PERMIKATO gathering across Toronto's universities.",
    caption: "PERMIKATO, 2026/2027",
    sizes: "(max-width: 1023px) 100vw, 42vw",
    tone: "#e0d4d4",
  },
};

/* --- Projects ---------------------------------------------------------- */

export const projectMedia: Record<string, MediaSlot> = {
  "global-trade-network": {
    kind: "image",
    id: "project/global-trade-network",
    context: "Projects · featured card + detail hero",
    aspect: "16/9",
    width: 1800,
    height: 1125,
    src: "/media/global-trade-network.png",
    alt: "The dashboard showing global trade flows as a network over a world map, filtered to significant edges.",
    sizes: "(max-width: 768px) 100vw, 760px",
    tone: "#dbe6f0",
  },
  "toronto-shelter-signal": {
    kind: "image",
    id: "project/toronto-shelter-signal",
    context: "Projects · featured card + detail hero",
    aspect: "16/9",
    width: 1800,
    height: 1125,
    src: null,
    alt: "The Tableau dashboard or Streamlit shelter map.",
    sizes: "(max-width: 768px) 100vw, 760px",
    tone: "#e4dce8",
  },
  torio: {
    kind: "video",
    id: "project/torio",
    context: "Projects · featured card + detail hero, muted loop on hover",
    aspect: "16/9",
    width: 1920,
    height: 1080,
    src: null,
    poster: null,
    alt: "Torio generating an itinerary from a place search.",
    sizes: "(max-width: 768px) 100vw, 760px",
    tone: "#dde5dd",
  },
  aidlink: {
    kind: "image",
    id: "project/aidlink",
    context: "Projects · full-list row thumbnail",
    aspect: "1/1",
    width: 480,
    height: 480,
    src: null,
    alt: "The AIDLINK map connecting survivors with aid providers.",
    sizes: "72px",
    tone: "#e6dcd2",
  },
};

export const allSlots: MediaSlot[] = [
  ...Object.values(aboutMedia),
  ...Object.values(projectMedia),
];

export function isFilled(slot: MediaSlot) {
  if (slot.kind === "sequence") return slot.frames.length > 0;
  return Boolean(slot.src);
}
