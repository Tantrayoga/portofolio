"use client";

import Link from "next/link";
import { useRef } from "react";
import CharRipple from "./motion/char-ripple";
import Magnetic from "./motion/magnetic";
import { person } from "@/lib/content";

const nav = [
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
  { href: "/about", label: "About me" },
];

/**
 * The avatar lives in a different subtree, so nav hover reaches it as an
 * event rather than a prop. Same trigger as the character ripple, so the two
 * read as one response instead of two coincidences.
 */
export function dispatchLook(point: { x: number; y: number } | null) {
  window.dispatchEvent(new CustomEvent("avatar:look", { detail: point }));
}

function NavItem({ href, label, current }: { href: string; label: string; current?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);

  const onHoverChange = (hovering: boolean) => {
    if (!hovering) return dispatchLook(null);
    const r = ref.current?.getBoundingClientRect();
    if (r) dispatchLook({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  if (current) {
    return (
      <li className="text-sm text-ink" aria-current="page">
        <CharRipple text={label} onHoverChange={onHoverChange} />
      </li>
    );
  }

  return (
    <li>
      <Magnetic strength={5} radius={60}>
        <Link
          ref={ref}
          href={href}
          className="block text-sm text-graphite transition-colors duration-[var(--dur-micro)] hover:text-accent"
        >
          <CharRipple text={label} onHoverChange={onHoverChange} />
        </Link>
      </Magnetic>
    </li>
  );
}

export default function SiteHeader({
  current,
  bordered = true,
}: {
  current?: string;
  bordered?: boolean;
}) {
  return (
    <header className={bordered ? "border-b border-rule" : ""}>
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-5 sm:px-8">
        <Magnetic strength={6} radius={70}>
          <Link
            href="/"
            data-flip="wordmark"
            className="t-card block leading-none transition-colors duration-[var(--dur-micro)] hover:text-accent"
          >
            {person.firstName}
          </Link>
        </Magnetic>

        <nav aria-label="Sections">
          <ul className="flex items-center gap-5 sm:gap-7">
            {nav.map((item) => (
              <NavItem
                key={item.href}
                href={item.href}
                label={item.label}
                current={item.href === current}
              />
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
