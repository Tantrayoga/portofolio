import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import ProjectCard, { ProjectRow } from "@/components/project-card";
import RevealLines from "@/components/motion/reveal-lines";
import StaggerIn from "@/components/motion/stagger-in";
import { featuredProjects, otherProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Network analysis of global trade, shelter occupancy forecasting, a Java travel planner, and a 24-hour disaster-response build.",
};

export default function Page() {
  return (
    <>
      <SiteHeader current="/projects" />

      <main
        id="main"
        className="mx-auto w-full max-w-5xl flex-1 px-6 py-20 sm:px-8 sm:py-24"
      >
        <div className="rise flex max-w-[46ch] flex-col gap-6">
          <p className="t-eyebrow">Projects</p>
          <RevealLines as="h1" className="t-page" lines={["Selected work"]} />
          <p className="t-lead">
            What I built, and the decision in each one that actually mattered.
          </p>
        </div>

        <h2 className="t-eyebrow mt-16 sm:mt-20">Featured</h2>

        <StaggerIn className="mt-6 flex flex-col gap-6">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </StaggerIn>

        <section className="mt-20">
          <h2 className="t-eyebrow">Everything else</h2>
          <StaggerIn className="mt-6 border-b border-rule">
            {otherProjects.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </StaggerIn>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
