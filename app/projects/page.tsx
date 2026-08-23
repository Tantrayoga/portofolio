import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import ProjectMedia from "@/components/project-media";
import { featuredProjects, otherProjects, type Project } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Network analysis of global trade, shelter occupancy forecasting, a Java travel planner, and a 24-hour disaster-response build.",
};

function LinkRow({ project }: { project: Project }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {project.links.map((link) => (
        <li key={link.label} className="flex items-baseline gap-2">
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group text-sm text-ink transition-colors duration-200 hover:text-accent"
          >
            {link.label}
            <span className="sr-only"> — {project.title}</span>
            <span
              aria-hidden
              className="ml-1 inline-block transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </a>
          {link.note ? (
            <span className="t-meta">({link.note})</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function FeaturedCard({ project }: { project: Project }) {
  return (
    <article
      id={project.slug}
      className="scroll-mt-24 flex flex-col gap-6 rounded-2xl border border-rule bg-card p-6 sm:p-8"
    >
      {project.media ? (
        <ProjectMedia media={project.media} title={project.title} />
      ) : null}

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="t-card">{project.title}</h3>
          <p className="t-meta">{project.date}</p>
        </div>
        <p className="t-body text-[1rem]">{project.description}</p>
      </div>

      <div className="flex flex-col gap-5 border-t border-rule pt-5">
        <ul className="t-meta flex flex-wrap gap-x-3 gap-y-1">
          {project.tech.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <LinkRow project={project} />
      </div>
    </article>
  );
}

function ListCard({ project }: { project: Project }) {
  return (
    <article
      id={project.slug}
      className="scroll-mt-24 grid gap-x-6 gap-y-3 border-t border-rule py-6 sm:grid-cols-[1fr_auto]"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h3 className="text-lg font-medium">{project.title}</h3>
          <p className="t-meta">{project.date}</p>
        </div>
        <p className="max-w-[64ch] text-[0.9375rem] text-graphite">
          {project.description}
        </p>
        <ul className="t-meta flex flex-wrap gap-x-3 gap-y-1 pt-1">
          {project.tech.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      </div>
      <div className="sm:pt-1">
        <LinkRow project={project} />
      </div>
    </article>
  );
}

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
          <h1 className="t-page">Selected work</h1>
          <p className="t-lead">
            What I built, and the decision in each one that actually mattered.
          </p>
        </div>

        <section className="mt-16 flex flex-col gap-6 sm:mt-20">
          {featuredProjects.map((project) => (
            <FeaturedCard key={project.slug} project={project} />
          ))}
        </section>

        <section className="mt-20">
          <h2 className="t-eyebrow">Everything else</h2>
          <div className="mt-6 border-b border-rule">
            {otherProjects.map((project) => (
              <ListCard key={project.slug} project={project} />
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
