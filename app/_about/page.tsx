import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import AboutNarrative from "@/components/about-narrative";
import { chapters, person } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Temanggung to Toronto — two scholarships, a double specialist at U of T, building things end to end, and PERMIKATO.",
};

export default function Page() {
  return (
    <>
      <SiteHeader current="/about" />

      <main id="main" className="flex-1">
        <div className="mx-auto w-full max-w-5xl px-6 pb-20 pt-20 sm:px-8 sm:pb-28 sm:pt-28">
          <div className="flex max-w-[38ch] flex-col gap-6">
            <p className="t-eyebrow">About</p>
            <h1 className="t-page">
              Temanggung
              <br />
              to Toronto
            </h1>
            <p className="t-lead">
              {chapters.length} chapters, in order. {person.places.join(" and ")}.
            </p>
          </div>
        </div>

        <AboutNarrative />

        <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:px-8">
          <p className="t-lead max-w-[46ch]">
            That&apos;s the story so far. The work itself is on the projects page.
          </p>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
