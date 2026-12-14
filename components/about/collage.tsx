"use client";

import Image from "next/image";
import { useState } from "react";
import Lightbox from "../media/lightbox";
import type { MediaSlot } from "@/lib/media";
import { galleryOf } from "@/lib/media";

/*
  Asymmetric photo collage for a pinned chapter: one base print and, where the
  slot has a gallery, a smaller print overlapping its corner. Every print is a
  button that opens the lightbox at that photo, so the whole collage is
  reachable and operable from the keyboard.

  Each print carries `data-collage-img`; the pinned narrative scrubs those
  elements with transform and opacity only.
*/
export default function Collage({ slot }: { slot: MediaSlot }) {
  const [index, setIndex] = useState<number | null>(null);
  if (slot.kind !== "image" || !slot.src) return null;

  const images = galleryOf(slot);
  const ratio = slot.aspect.replace("/", " / ");
  // A transparent logo should not be cropped to fill the frame.
  const fit = slot.src.endsWith(".png") ? "object-contain p-8" : "object-cover";

  return (
    <div className="relative">
      <div data-collage-img className="will-change-transform">
        <button
          type="button"
          onClick={() => setIndex(0)}
          aria-label={`${slot.alt} Open photo${images.length > 1 ? ` 1 of ${images.length}` : ""}.`}
          className="block w-full cursor-zoom-in overflow-hidden rounded-2xl"
          style={{ aspectRatio: ratio, backgroundColor: slot.tone ?? "var(--rule)" }}
        >
          <Image
            src={slot.src}
            alt=""
            width={slot.width}
            height={slot.height}
            sizes={slot.sizes}
            className={`h-full w-full ${fit}`}
          />
        </button>
        {slot.caption ? (
          <p className={`t-meta mt-3 ${images.length > 1 ? "max-w-[44%]" : ""}`}>{slot.caption}</p>
        ) : null}
      </div>

      {images.slice(1).map(({ src }, i) => (
        <div
          key={src}
          data-collage-img
          className="absolute -bottom-4 -right-4 w-[52%] will-change-transform"
          style={{ zIndex: i + 1 }}
        >
          <button
            type="button"
            onClick={() => setIndex(i + 1)}
            aria-label={`${slot.alt} Open photo ${i + 2} of ${images.length}.`}
            className="block w-full cursor-zoom-in overflow-hidden rounded-xl border-4 border-paper shadow-2xl"
            style={{ aspectRatio: ratio }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        </div>
      ))}

      {index !== null ? (
        <Lightbox
          images={images}
          index={index}
          onIndexChange={setIndex}
          onClose={() => setIndex(null)}
        />
      ) : null}
    </div>
  );
}
