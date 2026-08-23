import Link from "next/link";
import { person } from "@/lib/content";

const nav = [
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
  { href: "/about", label: "About" },
];

/** Sub-page header. The homepage uses its own quieter wordmark. */
export default function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-5 sm:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 t-meta text-ink transition-colors duration-200 hover:text-accent"
        >
          <span
            aria-hidden
            className="transition-transform duration-300 ease-out group-hover:-translate-x-1"
          >
            ←
          </span>
          {person.shortName}
        </Link>

        <nav aria-label="Sections">
          <ul className="flex items-center gap-6">
            {nav.map((item) =>
              item.href === current ? (
                <li key={item.href} className="t-meta text-ink" aria-current="page">
                  {item.label}
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="t-meta transition-colors duration-200 hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
