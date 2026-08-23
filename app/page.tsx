import HomeScene from "@/components/home-scene";
import SiteHeader from "@/components/site-header";
import { links } from "@/lib/content";

export default function Page() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <SiteHeader bordered={false} />

      <main id="main" className="flex min-h-0 flex-1 flex-col">
        <HomeScene />
      </main>

      <footer className="shrink-0 px-6 pb-5 sm:px-8">
        <ul className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-1">
          {[
            { label: "GitHub", href: links.github },
            { label: "LinkedIn", href: links.linkedin },
            { label: links.email, href: `mailto:${links.email}` },
          ].map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target={l.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="t-meta transition-colors duration-200 hover:text-accent"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}
