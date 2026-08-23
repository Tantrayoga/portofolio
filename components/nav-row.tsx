"use client";

import Link from "next/link";
import { useRef } from "react";
import type { HoverPoint } from "./avatar";

export type Destination = {
  index: string;
  label: string;
  href: string;
  note: string;
  external?: boolean;
};

export default function NavRow({
  destination,
  onTarget,
}: {
  destination: Destination;
  onTarget: (point: HoverPoint) => void;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  // Report the row's centre so the avatar has somewhere to look.
  const report = () => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    onTarget({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };
  const clear = () => onTarget(null);

  const className =
    "group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 sm:gap-x-8 border-t border-rule py-7 sm:py-8 transition-colors duration-300 hover:border-accent";

  const handlers = {
    onMouseEnter: report,
    onMouseLeave: clear,
    onFocus: report,
    onBlur: clear,
  };

  const inner = (
    <>
      <span className="t-meta transition-colors duration-300 group-hover:text-accent">
        {destination.index}
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="t-row transition-colors duration-300 group-hover:text-accent">
          {destination.label}
        </span>
        <span className="text-[0.9375rem] text-graphite max-w-[62ch] text-pretty">
          {destination.note}
        </span>
      </span>
      <span
        aria-hidden
        className="text-xl text-accent opacity-0 -translate-x-2 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-x-0"
      >
        →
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
