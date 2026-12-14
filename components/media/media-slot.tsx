"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CSS_EASE, DUR, prefersReducedMotion } from "@/lib/motion";
import { galleryOf, isFilled, type MediaSlot as Slot } from "@/lib/media";
import Lightbox from "./lightbox";

/*
  One swappable media box.

  The wrapper always reserves the slot's exact aspect ratio, so a placeholder
  and the real asset occupy an identical box and nothing shifts when assets
  land. The slot's `tone` paints underneath while an image decodes, so it
  fades from a related colour rather than from white.

  `reveal` settles the media into place with opacity and a small scale: both
  compositor-only properties, unlike the clip-path wipe this replaced.
*/
export default function MediaSlot({
  slot,
  className,
  priority = false,
  playing = false,
  reveal = true,
  rounded = "rounded-xl",
}: {
  slot: Slot;
  className?: string;
  priority?: boolean;
  /** Video slots play only while true. */
  playing?: boolean;
  reveal?: boolean;
  rounded?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Visible by default (so it is there without JS); only content below the
  // fold is hidden and then revealed as it scrolls in.
  useEffect(() => {
    if (!reveal) return;
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    const raf = requestAnimationFrame(() => setArmed(true));
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [reveal]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing && !prefersReducedMotion()) void v.play().catch(() => {});
    else v.pause();
  }, [playing]);

  const filled = isFilled(slot);
  const gallery = galleryOf(slot);
  const fit = slot.fit === "contain" ? "object-contain" : "object-cover";
  const hasGallery = gallery.length > 1;
  const hidden = armed && !shown;

  const image =
    slot.kind === "image" && slot.src ? (
      <Image
        src={slot.src}
        alt={hasGallery ? "" : slot.alt}
        width={slot.width}
        height={slot.height}
        sizes={slot.sizes}
        priority={priority}
        // The optimiser can't resize an animated GIF without dropping frames.
        unoptimized={slot.src.endsWith(".gif")}
        loading={priority ? undefined : "lazy"}
        onLoad={() => setLoaded(true)}
        className={`h-full w-full ${fit}`}
        style={{
          opacity: loaded ? 1 : 0,
          transition: `opacity ${DUR.base}s ${CSS_EASE.enter}`,
        }}
      />
    ) : null;

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${rounded} ${className ?? ""}`}
      style={{
        aspectRatio: slot.aspect.replace("/", " / "),
        backgroundColor: filled ? (slot.tone ?? "var(--rule)") : "var(--card)",
      }}
    >
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          opacity: hidden ? 0 : 1,
          transform: hidden ? "scale(1.04)" : "none",
          transition: armed
            ? `opacity ${DUR.meaningful}s ${CSS_EASE.enter}, transform ${DUR.slow}s ${CSS_EASE.enter}`
            : undefined,
        }}
      >
        {!filled ? (
          <Placeholder slot={slot} />
        ) : slot.kind === "video" ? (
          <video
            ref={videoRef}
            src={slot.src ?? undefined}
            poster={slot.poster ?? undefined}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={slot.alt}
            className="h-full w-full object-cover"
          >
            {/* Fallback for browsers that cannot play the source. Never the
                LCP element, so next/image would buy nothing here. */}
            {slot.poster ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={slot.poster} alt={slot.alt} className="h-full w-full object-cover" />
            ) : null}
          </video>
        ) : hasGallery ? (
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            aria-label={`${slot.alt} View all ${gallery.length} images.`}
            className="group relative block h-full w-full cursor-zoom-in"
          >
            {image}
            <span className="t-meta absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-white">
              +{gallery.length - 1} more
            </span>
          </button>
        ) : (
          image
        )}
      </div>

      {hasGallery && lightboxIndex !== null ? (
        <Lightbox
          images={gallery}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      ) : null}
    </div>
  );
}

/*
  Placeholder. A designed object in the site's own tokens — a hairline grid
  and the slot's exact specification — rather than a grey box, so an unfilled
  slot reads as "reserved" in either theme, not as "broken".
*/
function Placeholder({ slot }: { slot: Slot }) {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-4 text-center"
      style={{
        backgroundColor: "var(--card)",
        backgroundImage:
          "linear-gradient(var(--rule) 1px, transparent 1px), linear-gradient(90deg, var(--rule) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
        backgroundPosition: "center",
      }}
    >
      <span className="t-meta rounded bg-card px-2 py-0.5 text-ink">{slot.id}</span>
      <span className="t-meta rounded bg-card px-2 py-0.5">
        {slot.kind} · {slot.width}×{slot.height} · {slot.aspect}
      </span>
    </div>
  );
}
