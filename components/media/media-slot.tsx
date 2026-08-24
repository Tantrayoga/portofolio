"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CSS_EASE, DUR } from "@/lib/motion";
import { isFilled, type MediaSlot as Slot } from "@/lib/media";

/*
  One swappable media box.

  The wrapper always reserves the slot's exact aspect ratio, so a placeholder
  and the real asset occupy an identical box and nothing shifts when assets
  land. The slot's `tone` paints underneath while an image decodes, so it
  fades from a related colour rather than from white.

  `reveal` wipes the media open with a clip-path instead of fading it — the
  same entrance the rest of the site uses, applied to pictures.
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
  const [shown, setShown] = useState(!reveal);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!reveal) return;
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const raf = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(raf);
    }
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
    return () => io.disconnect();
  }, [reveal]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) void v.play().catch(() => {});
    else v.pause();
  }, [playing]);

  const filled = isFilled(slot);

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${rounded} ${className ?? ""}`}
      style={{
        aspectRatio: slot.aspect.replace("/", " / "),
        backgroundColor: slot.tone ?? "var(--rule)",
      }}
    >
      <div
        className="absolute inset-0 will-change-[clip-path]"
        style={{
          clipPath: shown ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)",
          transition: `clip-path ${DUR.slow}s ${CSS_EASE.enter}`,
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
            {/* No-video fallback: the poster still communicates the slot. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- fallback
                for browsers that cannot play the source; never the LCP element. */}
            {slot.poster ? (
              <img src={slot.poster} alt={slot.alt} className="h-full w-full object-cover" />
            ) : null}
          </video>
        ) : slot.kind === "image" && slot.src ? (
          <Image
            src={slot.src}
            alt={slot.alt}
            width={slot.width}
            height={slot.height}
            sizes={slot.sizes}
            priority={priority}
            loading={priority ? undefined : "lazy"}
            onLoad={() => setLoaded(true)}
            className="h-full w-full object-cover"
            style={{
              opacity: loaded ? 1 : 0,
              transition: `opacity ${DUR.base}s ${CSS_EASE.enter}`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

/*
  Placeholder. Deliberately a designed object in the site palette — a soft
  duotone wash with a fine grain and the slot label — rather than a grey box,
  so an unfilled slot still looks intentional.
*/
function Placeholder({ slot }: { slot: Slot }) {
  const label = slot.kind === "sequence" ? "frame sequence" : slot.kind;
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center"
      style={{
        backgroundImage: `linear-gradient(140deg, ${slot.tone ?? "#dfe3e9"} 0%, var(--card) 100%)`,
      }}
    >
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]">
        <filter id={`grain-${slot.id.replace(/\W/g, "")}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect
          width="100%"
          height="100%"
          filter={`url(#grain-${slot.id.replace(/\W/g, "")})`}
        />
      </svg>
      <span className="t-meta relative text-ink/55">{slot.id}</span>
      <span className="t-meta relative text-ink/35" style={{ fontSize: 10 }}>
        {label} · {slot.width}×{slot.height} · {slot.aspect}
      </span>
    </div>
  );
}
