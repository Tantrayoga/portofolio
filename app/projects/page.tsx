import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import ProjectCard, { ProjectRow } from "@/components/project-card";
import ArchitectureStepper from "@/components/projects/architecture-stepper";
import StaggerIn from "@/components/motion/stagger-in";
import Ph from "@/components/ui/ph";
import { StackBadges } from "@/components/ui/stack-badge";
import { ArrowUpRight } from "@/components/ui/icons";
import { diagramFor } from "@/lib/architecture";
import {
  experience,
  featuredProjects,
  flagshipProjects,
  leadership,
  otherProjects,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Text-to-SQL with a quantized local model that knows when to abstain, a nanosecond-scale C++ matching engine, network analysis of global trade, shelter occupancy forecasting, and backend engineering experience.",
};

/*
  Ordered by technical depth, and deliberately unequal: the flagships at full
  width, the featured work as cards, the rest as rows, then experience, and
  leadership last. No bento grid of same-sized tiles.
*/
export default function Page() {
  return (
    <>
      <SiteHeader current="/projects" />

      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-6 py-20 sm:px-8 sm:py-24">
        <div className="flex max-w-[50ch] flex-col gap-6">
          <p className="t-eyebrow">Projects</p>
          <h1 className="t-page">Selected work</h1>
          <p className="t-lead">
            What I built, the decision in each one that actually mattered, and what I rejected to
            make it.
          </p>
        </div>

        <section aria-labelledby="flagship-heading" className="mt-16 sm:mt-20">
          <h2 id="flagship-heading" className="t-eyebrow">
            Flagship
          </h2>
          <div className="mt-6 flex flex-col gap-6">
            {flagshipProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} flagship />
            ))}
          </div>
        </section>

        <section aria-labelledby="featured-heading" className="mt-16">
          <h2 id="featured-heading" className="t-eyebrow">
            Featured
          </h2>
          <StaggerIn className="mt-6 flex flex-col gap-6">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </StaggerIn>
        </section>

        <section aria-labelledby="archive-heading" className="mt-20">
          <h2 id="archive-heading" className="t-eyebrow">
            Everything else
          </h2>
          <div className="mt-6 border-b border-rule">
            {otherProjects.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </div>
        </section>

        <section aria-labelledby="experience-heading" className="mt-24">
          <h2 id="experience-heading" className="t-eyebrow">
            Experience
          </h2>
          {experience.map((role) => {
            const diagram = diagramFor(role.id);
            return (
              <article key={role.id} id={role.id} className="mt-6 flex flex-col gap-8">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className="t-chapter">{role.org}</h3>
                    <p className="t-meta">{role.period}</p>
                  </div>
                  <p className="t-lead">
                    {role.role} · {role.location}
                  </p>
                  <p className="t-body">{role.summary}</p>
                  <StackBadges tech={role.stack} />
                  <ul className="mt-2 flex flex-col gap-2.5 border-l-2 border-accent pl-5">
                    {role.outcomes.map((outcome) => (
                      <li key={outcome} className="text-[0.9375rem]">
                        <Ph text={outcome} />
                      </li>
                    ))}
                  </ul>
                </div>
                {diagram ? <ArchitectureStepper diagram={diagram} /> : null}
              </article>
            );
          })}
        </section>

        <section aria-labelledby="leadership-heading" className="mt-24">
          <h2 id="leadership-heading" className="t-eyebrow">
            Leadership
          </h2>
          <article className="mt-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h3 className="t-chapter">{leadership.org}</h3>
              <p className="t-meta">{leadership.term} term</p>
            </div>
            <p className="t-lead">
              {leadership.role} · {leadership.fullName}
            </p>
            <p className="t-body">{leadership.summary}</p>
            {leadership.outcomes.length ? (
              <ul className="mt-2 flex flex-col gap-2.5 border-l-2 border-accent pl-5">
                {leadership.outcomes.map((outcome) => (
                  <li key={outcome} className="text-[0.9375rem]">
                    <Ph text={outcome} />
                  </li>
                ))}
              </ul>
            ) : null}
            <a
              href={leadership.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-6 w-fit items-center gap-1 text-sm text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
            >
              {leadership.link.label} <ArrowUpRight className="h-3 w-3" />
            </a>
          </article>
        </section>

      </main>

      <SiteFooter />
    </>
  );
}
