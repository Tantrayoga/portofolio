import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import RevealLines from "@/components/motion/reveal-lines";
import SiteFooter from "@/components/site-footer";
import AboutNarrative from "@/components/about-narrative";
import { links } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Temanggung to Toronto — a full-ride scholarship, a double specialist at U of T, teaching, and PERMIKATO.",
};

export default function Page() {
  return (
    <>
      <SiteHeader current="/about" />

      <main
        id="main"
        className="mx-auto w-full max-w-5xl flex-1 px-6 py-20 sm:px-8 sm:py-28"
      >
        <div className="rise flex max-w-[34ch] flex-col gap-6">
          <p className="t-eyebrow">About</p>
          <RevealLines as="h1" className="t-page" lines={["Temanggung", "to Toronto"]} />
          <p className="t-lead">
            Six chapters, in order. Scroll.
          </p>
        </div>

        <div className="mt-24 sm:mt-32">
          <AboutNarrative />
        </div>

        <div className="mt-28 flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-rule pt-8">
          <span className="t-eyebrow">Elsewhere</span>
          <a
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-graphite transition-colors duration-200 hover:text-accent"
          >
            GitHub
          </a>
          <a
            href={links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-graphite transition-colors duration-200 hover:text-accent"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${links.email}`}
            className="text-sm text-graphite transition-colors duration-200 hover:text-accent"
          >
            {links.email}
          </a>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
