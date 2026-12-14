/**
 * Media manifest — the single place real assets get wired in.
 *
 * Every slot declares its final aspect ratio and intrinsic dimensions up
 * front, and the placeholder reserves exactly that box. Dropping in a real
 * photo or video is a data change here: set `src` and the placeholder
 * disappears with zero layout shift.
 *
 * Shoot or crop to the `width x height` given for each slot.
 *
 * Validated against `MediaSlotSchema` at build time by
 * `lib/validate-content.ts`.
 */

import type { Aspect, MediaSlot } from "./schema";

export type { Aspect, MediaSlot } from "./schema";

export const ASPECT_RATIO: Record<Aspect, number> = {
  "16/9": 16 / 9,
  "16/10": 16 / 10,
  "3/2": 3 / 2,
  "4/3": 4 / 3,
  "4/5": 4 / 5,
  "1/1": 1,
  "21/9": 21 / 9,
};

/* --- About narrative -------------------------------------------------- */

export const aboutMedia: Record<string, MediaSlot> = {
  temanggung: {
    kind: "image",
    id: "about/temanggung",
    context: "About · chapter 01 — pinned collage base layer",
    aspect: "4/5",
    width: 1600,
    height: 2000,
    src: "/media/about/temanggung.jpeg",
    alt: "Temanggung — tobacco fields with the volcanoes behind them.",
    caption: "Temanggung, Central Java",
    sizes: "(max-width: 1023px) 100vw, 50vw",
    tone: "#cfd6cd",
  },
  "boarding-school": {
    kind: "image",
    id: "about/boarding-school",
    context: "About · chapter 02 — pinned collage, base + one offset print",
    aspect: "3/2",
    width: 1600,
    height: 1067,
    src: "/media/about/boarding-school-1.jpg",
    alt: "SMA Pradita Dirgantara — the boarding school acceptance.",
    caption: "SMA Pradita Dirgantara",
    sizes: "(max-width: 1023px) 100vw, 50vw",
    tone: "#d6d2c8",
    gallery: ["/media/about/boarding-school-2.jpeg"],
  },
  scholarship: {
    kind: "image",
    id: "about/scholarship",
    context: "About · chapter 03 — pinned collage base layer",
    aspect: "3/2",
    width: 1600,
    height: 1067,
    src: "/media/about/scholarship.jpeg",
    alt: "Beasiswa Indonesia Maju — the acceptance itself.",
    caption: "Beasiswa Indonesia Maju",
    sizes: "(max-width: 1023px) 100vw, 50vw",
    tone: "#d3d8e2",
  },
  toronto: {
    kind: "image",
    id: "about/toronto-arrival",
    context: "About · chapter 04 — pinned collage, base + one offset print",
    aspect: "3/2",
    width: 1600,
    height: 1067,
    src: "/media/about/toronto-1.jpeg",
    alt: "Arriving in Toronto.",
    caption: "Toronto",
    sizes: "(max-width: 1023px) 100vw, 50vw",
    tone: "#c9d2dd",
    gallery: ["/media/about/toronto-2.jpeg"],
  },
  intern: {
    kind: "image",
    id: "about/intern",
    context: "About · chapter 06 — pinned collage, base + one offset print",
    aspect: "16/9",
    width: 1920,
    height: 1080,
    src: "/media/about/intern-1.jpeg",
    alt: "Backend systems worked on at Bank Rakyat Indonesia.",
    caption: "Bank Rakyat Indonesia, Yogyakarta",
    sizes: "(max-width: 1023px) 100vw, 50vw",
    tone: "#ccd4d9",
    gallery: ["/media/about/intern-2.jpeg"],
  },
  permikato: {
    kind: "image",
    id: "about/permikato",
    context: "About · chapter 07 — pinned collage base layer (transparent PNG)",
    aspect: "1/1",
    width: 1200,
    height: 1200,
    src: "/media/about/permikato-logo.png",
    alt: "The PERMIKATO logo.",
    caption: "PERMIKATO, 2026/2027",
    sizes: "(max-width: 1023px) 100vw, 50vw",
    tone: "#e0d4d4",
  },
};

/* --- Projects ---------------------------------------------------------- */

/*
  Projects without a screenshot have no slot at all: their cards render
  text-only (or with their architecture diagram) rather than an empty frame.
*/
export const projectMedia: Record<string, MediaSlot> = {
  "ask-toronto": {
    kind: "image",
    id: "project/ask-toronto",
    context: "Projects · flagship card + detail hero",
    aspect: "4/3",
    fit: "contain",
    width: 1600,
    height: 1147,
    src: "/media/ask-toronto/demo-answer.gif",
    alt: "The Ask Toronto demo answering a question: the question becomes one SQL query, the result is drawn as a ward map, and the SQL is shown underneath.",
    caption: "The local demo running the seed-1 Q8_0 model on an M4 Pro.",
    sizes: "(max-width: 768px) 100vw, 960px",
    tone: "#f5f4f1",
    gallery: [
      {
        src: "/media/ask-toronto/demo-abstain.gif",
        alt: "The demo refusing a question about population: population isn't in the database, so the model answers ABSTAIN instead of inventing a query.",
      },
      {
        src: "/media/ask-toronto/reliability-and-risk-coverage.png",
        alt: "Two charts. Left, reliability: every model variant sits far below the diagonal, so all of them are overconfident. Right, risk-coverage: the fine-tuned variants keep selective risk well below the base model's at every coverage level.",
      },
    ],
  },
  chronosml: {
    kind: "image",
    id: "project/chronosml",
    context: "Projects · flagship card + detail hero",
    aspect: "16/10",
    fit: "contain",
    width: 1200,
    height: 761,
    src: "/media/chronosml/terminal-replay.gif",
    alt: "Live market replay on an Apple M1: one million binary orders streaming through the engine, with the order book and the imbalance signal updating in a terminal dashboard.",
    caption: "Slowed with --pace 400 so it can be followed; paused time is excluded from the reported throughput.",
    sizes: "(max-width: 768px) 100vw, 960px",
    tone: "#242b31",
    gallery: [
      {
        src: "/media/chronosml/latency-histogram.png",
        alt: "Latency on an Apple M4 Pro over a 1M-message replay. Left, a log-scale histogram with p50, p90, p95, p99 and p99.9 marked; right, the complementary CDF showing rare slow events far out in the tail.",
      },
    ],
  },
  "global-trade-network": {
    kind: "image",
    id: "project/global-trade-network",
    context: "Projects · featured card + detail hero",
    aspect: "16/9",
    width: 1800,
    height: 1013,
    src: "/media/global-trade-network.png",
    alt: "The dashboard showing global trade flows as a network over a world map, filtered to significant edges.",
    sizes: "(max-width: 768px) 100vw, 760px",
    tone: "#dbe6f0",
  },
};

export const allSlots: MediaSlot[] = [
  ...Object.values(aboutMedia),
  ...Object.values(projectMedia),
];

export type GalleryImage = { src: string; alt: string };

/** The primary image followed by its gallery, each with its own alt text. */
export function galleryOf(slot: MediaSlot): GalleryImage[] {
  if (slot.kind !== "image" || !slot.src) return [];
  return [
    { src: slot.src, alt: slot.alt },
    ...(slot.gallery ?? []).map((g) => (typeof g === "string" ? { src: g, alt: slot.alt } : g)),
  ];
}

export function isFilled(slot: MediaSlot) {
  return Boolean(slot.src);
}
