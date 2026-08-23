"use client";

import Link from "next/link";
import { useRef } from "react";
import type { HoverPoint } from "./avatar";

export default function NavLink({
  href,
  children,
  onTarget,
  external,
}: {
  href: string;
  children: React.ReactNode;
  onTarget: (point: HoverPoint) => void;
  external?: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  const report = () => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    onTarget({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  const clear = () => onTarget(null);

  const className =
    "text-base sm:text-lg text-foreground/80 hover:text-accent transition-colors duration-200 underline-offset-4 hover:underline";

  if (external) {
    return (
      <a
        ref={ref}
        href={href}
        className={className}
        onMouseEnter={report}
        onMouseLeave={clear}
        onFocus={report}
        onBlur={clear}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      ref={ref}
      href={href}
      className={className}
      onMouseEnter={report}
      onMouseLeave={clear}
      onFocus={report}
      onBlur={clear}
    >
      {children}
    </Link>
  );
}
