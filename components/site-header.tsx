import Link from "next/link";
import { person } from "@/lib/content";

const nav = [
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
  { href: "/about", label: "About me" },
];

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
        <Link
          href="/"
          className="t-card leading-none transition-colors duration-200 hover:text-accent"
        >
          {person.firstName}
        </Link>

        <nav aria-label="Sections">
          <ul className="flex items-center gap-5 sm:gap-7">
            {nav.map((item) =>
              item.href === current ? (
                <li
                  key={item.href}
                  className="text-sm text-ink"
                  aria-current="page"
                >
                  {item.label}
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-graphite transition-colors duration-200 hover:text-accent"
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
