import type { Metadata } from "next";
import PageShell from "@/components/page-shell";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Network analysis, shelter occupancy forecasting, a Java travel planner, and a 24-hour disaster-response build.",
};

export default function Page() {
  return (
    <PageShell
      title="Projects"
      current="/projects"
      intro="What I built, and what I was actually trying to work out while building it."
    >
      <div className="flex flex-col gap-5">
        {projects.map((project) => (
          <article
            key={project.slug}
            id={project.slug}
            className="scroll-mt-24 rounded-2xl border border-line bg-surface p-6 sm:p-7 flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <h2 className="t-tile">{project.title}</h2>
              <p className="t-meta">{project.date}</p>
            </div>

            <p className="max-w-[66ch] text-[0.9375rem] leading-relaxed text-mist">
              {project.description}
            </p>

            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
              <ul className="t-meta flex flex-wrap gap-x-3 gap-y-1">
                {project.tech.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {project.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group text-sm text-mist hover:text-turmeric transition-colors duration-200"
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
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
