import Link from "next/link";
import SiteFooter from "./site-footer";
import { person } from "@/lib/content";

const sections = [
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/skills", label: "Skills" },
];

export default function PageShell({
  title,
  intro,
  current,
  children,
}: {
  title: string;
  intro?: string;
  /** href of the page being rendered, so it sits inert in the section nav */
  current?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="mx-auto w-full max-w-3xl px-6 sm:px-8 pt-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 t-meta hover:text-turmeric transition-colors duration-200"
        >
          <span
            aria-hidden
            className="transition-transform duration-300 ease-out group-hover:-translate-x-1"
          >
            ←
          </span>
          {person.shortName}
        </Link>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 sm:px-8 py-16 sm:py-20"
      >
        <div className="rise flex flex-col gap-5">
          <h1 className="t-display">{title}</h1>
          {intro ? (
            <p className="t-lead max-w-[62ch] text-balance">{intro}</p>
          ) : null}
        </div>

        <div
          className="rise mt-16 flex flex-col gap-16"
          style={{ animationDelay: "80ms" }}
        >
          {children}
        </div>

        <nav
          aria-label="Sections"
          className="rise mt-24 flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-line pt-8"
          style={{ animationDelay: "160ms" }}
        >
          {sections.map((section) =>
            section.href === current ? (
              <span key={section.href} className="text-sm text-mist/50">
                {section.label}
              </span>
            ) : (
              <Link
                key={section.href}
                href={section.href}
                className="text-sm text-mist hover:text-turmeric transition-colors duration-200"
              >
                {section.label}
              </Link>
            ),
          )}
        </nav>
      </main>

      <SiteFooter />
    </>
  );
}
