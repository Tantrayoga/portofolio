"use client";

import Link from "next/link";
import { useRef } from "react";
import CharRipple from "./motion/char-ripple";
import Magnetic from "./motion/magnetic";
import { MotionToggle, SearchTrigger, ThemeToggle } from "./ui/pref-toggles";
import { person } from "@/lib/content";

const nav = [
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
];

/**
 * The avatar lives in a different subtree, so nav hover reaches it as an
 * event rather than a prop. Same trigger as the character ripple, so the two
 * read as one response instead of two coincidences.
 */
export function dispatchLook(point: { x: number; y: number } | null) {
  window.dispatchEvent(new CustomEvent("avatar:look", { detail: point }));
}

/** Hovering a nav item also smiles the avatar — same channel pattern as `dispatchLook`. */
function dispatchMood(smiling: boolean) {
  window.dispatchEvent(new CustomEvent("avatar:mood", { detail: smiling }));
}

function NavItem({ href, label, current }: { href: string; label: string; current?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);

  const onHoverChange = (hovering: boolean) => {
    dispatchMood(hovering);
    if (!hovering) return dispatchLook(null);
    const r = ref.current?.getBoundingClientRect();
    if (r) dispatchLook({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  if (current) {
    return (
      <li className="flex min-h-9 items-center text-sm text-ink" aria-current="page">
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
          className="flex min-h-9 items-center text-sm text-graphite transition-colors duration-[var(--dur-micro)] hover:text-accent"
        >
          <CharRipple text={label} onHoverChange={onHoverChange} />
        </Link>
      </Magnetic>
    </li>
  );
}

/*
  Everything a recruiter needs without a click: the name, the three sections,
  search, and the theme and motion switches. Below `sm` the nav drops to its
  own row so nothing is squeezed under the 24px target minimum at 375px.
*/
export default function SiteHeader({
  current,
  bordered = true,
  wide = false,
}: {
  current?: string;
  bordered?: boolean;
  wide?: boolean;
}) {
  return (
    <header className={bordered ? "border-b border-rule" : ""}>
      <div
        className={`mx-auto flex w-full flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 sm:px-8 ${
          wide ? "max-w-6xl" : "max-w-5xl"
        }`}
      >
        <Magnetic strength={6} radius={70}>
          <Link
            href="/"
            aria-label={`${person.name} — home`}
            className="t-card flex min-h-9 items-center leading-none transition-colors duration-[var(--dur-micro)] hover:text-accent"
          >
            {person.shortName}
          </Link>
        </Magnetic>

        <nav aria-label="Sections" className="order-3 w-full sm:order-none sm:ml-auto sm:w-auto">
          <ul className="flex items-center gap-6 sm:gap-7">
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

        <div className="ml-auto flex items-center gap-1.5 sm:ml-0">
          <SearchTrigger />
          <ThemeToggle />
          <MotionToggle />
        </div>
      </div>
    </header>
  );
}
