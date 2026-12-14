"use client";

import { useEffect, useRef } from "react";
import Portal from "../ui/portal";
import { CloseIcon } from "../ui/icons";
import type { GalleryImage } from "@/lib/media";

/*
  Accessible image lightbox.

  A modal dialog rendered through a portal, so it is positioned against the
  viewport whatever transforms its trigger sits inside. Focus moves in on
  open, is trapped while it is open, and returns to the trigger on close.
  Escape closes; Left and Right change photo; every control is a real button
  at least 44px square, so nothing depends on a gesture.
*/
export default function Lightbox({
  images,
  index,
  onIndexChange,
  onClose,
}: {
  images: GalleryImage[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const many = images.length > 1;

  // Take focus on open; give it back to whatever opened us on close.
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => trigger?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (many && e.key === "ArrowRight") {
        onIndexChange((index + 1) % images.length);
      } else if (many && e.key === "ArrowLeft") {
        onIndexChange((index - 1 + images.length) % images.length);
      } else if (e.key === "Tab") {
        // Focus trap across the dialog's own buttons.
        const stops = dialogRef.current?.querySelectorAll<HTMLElement>("button");
        if (!stops || stops.length === 0) return;
        const first = stops[0];
        const last = stops[stops.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, images.length, many, onIndexChange, onClose]);

  const control =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white transition-colors duration-[var(--dur-micro)] hover:bg-white/15";

  return (
    <Portal>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Image ${index + 1} of ${images.length}`}
        data-lenis-prevent
        className="fixed inset-0 z-[75] flex items-center justify-center bg-black/90 p-4 sm:p-8"
        onClick={onClose}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close image viewer"
          className={`${control} absolute right-4 top-4`}
        >
          <CloseIcon />
        </button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[index].src}
          alt={images[index].alt}
          className="max-h-[82vh] max-w-full rounded-lg object-contain"
          onClick={(e) => e.stopPropagation()}
        />

        {many ? (
          <div
            className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onIndexChange((index - 1 + images.length) % images.length)}
              aria-label="Previous photo"
              className={control}
            >
              <span aria-hidden>←</span>
            </button>
            <span className="t-num text-sm text-white" aria-hidden>
              {index + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => onIndexChange((index + 1) % images.length)}
              aria-label="Next photo"
              className={control}
            >
              <span aria-hidden>→</span>
            </button>
          </div>
        ) : null}
      </div>
    </Portal>
  );
}
