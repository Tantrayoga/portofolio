"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Media } from "@/lib/content";

export default function ProjectMedia({
  media,
  title,
  playing = false,
}: {
  media: NonNullable<Media>;
  title: string;
  /** Card hover — video media plays muted and loops while true. */
  playing?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) void v.play().catch(() => {});
    else v.pause();
  }, [playing]);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  const inner =
    media.kind === "image" ? (
      <Image
        src={media.src}
        alt={media.alt}
        width={2880}
        height={1800}
        loading="lazy"
        sizes="(max-width: 768px) 100vw, 720px"
        className="h-full w-full object-cover object-top"
      />
    ) : (
      <video
        ref={videoRef}
        src={media.src}
        poster={media.poster}
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover object-top"
      />
    );

  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => setOpen(true)}
        aria-label={`Expand preview of ${title}`}
        data-cursor="view"
        className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-rule bg-paper"
      >
        {inner}
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-rule bg-card/95 px-3 py-1 text-xs opacity-0 transition-opacity duration-[var(--dur-micro-slow)] group-focus-visible:opacity-100">
          Expand
        </span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} preview`}
          onClick={close}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-full w-full max-w-6xl overflow-auto rounded-xl border border-rule bg-card"
          >
            {media.kind === "image" ? (
              <Image
                src={media.src}
                alt={media.alt}
                width={2880}
                height={1800}
                className="h-auto w-full"
              />
            ) : (
              <video
                src={media.src}
                controls
                autoPlay
                loop
                className="h-auto w-full"
              />
            )}
          </div>
          <button
            ref={closeRef}
            onClick={close}
            className="absolute right-4 top-4 rounded-full border border-rule bg-card px-4 py-2 text-sm"
          >
            Close
          </button>
        </div>
      ) : null}
    </>
  );
}
