import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import SkillGraph from "@/components/skill-graph";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "An interactive map of the languages, systems and tools Ariel Tantrayoga works with, linked to the projects that used them.",
};

export default function Page() {
  return (
    <>
      <SiteHeader current="/skills" />

      <main
        id="main"
        className="mx-auto w-full max-w-5xl flex-1 px-6 py-14 sm:px-8 sm:py-16"
      >
        <div className="rise flex max-w-[54ch] flex-col gap-5">
          <p className="t-eyebrow">Skills</p>
          <h1 className="t-page">What I work with</h1>
          <p className="t-lead">
            Grouped by category and connected to the work. Trimmed to what I can
            defend in depth — nothing padded.
          </p>
        </div>

        <div className="mt-12 sm:mt-14">
          <SkillGraph />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
