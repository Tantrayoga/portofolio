"use client";

import Link from "next/link";
import { useRef } from "react";
import type { HoverPoint } from "./avatar";

export type Destination = {
  index: string;
  label: string;
  href: string;
  note: string;
  span: "wide" | "narrow";
  external?: boolean;
};

export default function NavTile({
  destination,
  onTarget,
}: {
  destination: Destination;
  onTarget: (point: HoverPoint) => void;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  // Report the tile's centre so the avatar has something to look at.
  const report = () => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    onTarget({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };
  const clear = () => onTarget(null);

  const className = [
    destination.span === "wide" ? "sm:col-span-2" : "sm:col-span-1",
    "group relative flex flex-col justify-between gap-6 rounded-2xl",
    "border border-line bg-surface p-6 sm:p-7 min-h-[9.5rem]",
    "transition-[transform,border-color] duration-300 ease-out",
    "hover:-translate-y-0.5 hover:border-turmeric",
  ].join(" ");

  const handlers = {
    onMouseEnter: report,
    onMouseLeave: clear,
    onFocus: report,
    onBlur: clear,
  };

  const inner = (
    <>
      <span className="t-meta text-turmeric">{destination.index}</span>
      <span className="flex flex-col gap-1.5">
        <span className="t-tile flex items-center gap-2">
          {destination.label}
          <span
            aria-hidden
            className="text-turmeric opacity-0 -translate-x-2 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-x-0"
          >
            →
          </span>
        </span>
        <span className="text-sm text-mist leading-relaxed max-w-[42ch]">
          {destination.note}
        </span>
      </span>
    </>
  );

  if (destination.external) {
    return (
      <a ref={ref} href={destination.href} className={className} {...handlers}>
        {inner}
      </a>
    );
  }

  return (
    <Link ref={ref} href={destination.href} className={className} {...handlers}>
      {inner}
    </Link>
  );
}
