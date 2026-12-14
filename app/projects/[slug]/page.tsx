import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import DetailHero from "@/components/detail-hero";
import ArchitectureStepper from "@/components/projects/architecture-stepper";
import Metrics from "@/components/projects/metrics";
import ProjectLinks from "@/components/projects/project-links";
import Ph from "@/components/ui/ph";
import Frame from "@/components/ui/frame";
import { StackBadges } from "@/components/ui/stack-badge";
import { diagramFor } from "@/lib/architecture";
import { projects, projectBySlug } from "@/lib/content";
import { isFilled, projectMedia } from "@/lib/media";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/projects/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = projectBySlug(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.description.slice(0, 160),
  };
}

function SectionHeading({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="t-meta text-accent">{String(index).padStart(2, "0")}</p>
      <h2 className="t-chapter">{children}</h2>
    </div>
  );
}

/*
  The case-study template. Every project renders through the same order:
  metadata and headline metrics, the problem, the interactive component, the
  decisions with what was rejected, validation and outcomes, what I'd do
  differently, then links. A section with nothing honest to say is left out
  rather than padded.
*/
export default async function Page(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;
  const project = projectBySlug(slug);
  if (!project) notFound();

  const slot = projectMedia[project.slug];
  const diagram = project.interactives.includes("architecture") ? diagramFor(project.slug) : undefined;
  const next = projects[(projects.findIndex((p) => p.slug === project.slug) + 1) % projects.length];
  const study = project.caseStudy;

  // Sections are numbered in the order they actually render.
  const order = [
    "problem",
    diagram ? "architecture" : null,
    "decisions",
    "validation",
    study.retrospective ? "retrospective" : null,
    "links",
  ].filter(Boolean);
  const number = (name: string) => order.indexOf(name) + 1;

  return (
    <>
      <SiteHeader current="/projects" />

      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-6 py-14 sm:px-8 sm:py-16">
        <article className="flex flex-col gap-20">
          {/* hero: metadata and headline metrics */}
          <header className="flex flex-col gap-10">
            <Link
              href="/projects"
              className="group t-meta inline-flex min-h-6 w-fit items-center gap-2 transition-colors duration-[var(--dur-micro)] hover:text-accent"
            >
              <span
                aria-hidden
                className="transition-transform duration-[var(--dur-micro-slow)] ease-[var(--ease-enter)] group-hover:-translate-x-1"
              >
                ←
              </span>
              All projects
            </Link>

            <div className="flex max-w-[60ch] flex-col gap-5">
              <p className="t-eyebrow">
                <Ph text={project.date} />
              </p>
              <h1 className="t-page text-balance">{project.title}</h1>
              <p className="t-lead">{project.description}</p>
            </div>

            <Frame className="p-6 sm:p-8">
              <Metrics metrics={project.metrics} />
              <dl className="mt-7 grid gap-x-10 gap-y-5 border-t border-rule pt-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <div className="flex flex-col gap-2">
                  <dt className="t-eyebrow">Role</dt>
                  <dd className="text-sm">
                    <Ph text={project.role} />
                  </dd>
                </div>
                <div className="flex flex-col gap-2">
                  <dt className="t-eyebrow">Built with</dt>
                  <dd>
                    <StackBadges tech={project.tech} />
                  </dd>
                </div>
              </dl>
            </Frame>

            {slot && isFilled(slot) ? <DetailHero slug={project.slug} slot={slot} /> : null}
          </header>

          <section className="flex flex-col gap-6">
            <SectionHeading index={number("problem")}>The problem</SectionHeading>
            {study.problem.map((paragraph) => (
              <p key={paragraph.slice(0, 32)} className="t-body">
                {paragraph}
              </p>
            ))}
          </section>

          {diagram ? (
            <section className="flex flex-col gap-6">
              <SectionHeading index={number("architecture")}>How it fits together</SectionHeading>
              <ArchitectureStepper diagram={diagram} />
            </section>
          ) : null}

          <section className="flex flex-col gap-8">
            <SectionHeading index={number("decisions")}>Key engineering decisions and tradeoffs</SectionHeading>
            <ol className="flex flex-col gap-6">
              {study.decisions.map((decision) => (
                <li key={decision.title} className="rounded-2xl border border-rule bg-card p-6 sm:p-8">
                  <h3 className="t-card">{decision.title}</h3>
                  <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5 border-l-2 border-accent pl-4">
                      <dt className="t-eyebrow text-accent">Chosen</dt>
                      <dd className="font-medium">{decision.chosen}</dd>
                    </div>
                    <div className="flex flex-col gap-1.5 border-l-2 border-rule pl-4">
                      <dt className="t-eyebrow">Rejected</dt>
                      <dd className="text-graphite">{decision.rejected}</dd>
                    </div>
                  </dl>
                  <p className="t-body mt-5 text-[1rem]">{decision.why}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="flex flex-col gap-6">
            <SectionHeading index={number("validation")}>Validation and quantified outcomes</SectionHeading>
            <ul className="flex flex-col gap-3 border-l-2 border-accent pl-6">
              {study.validation.map((item) => (
                <li key={item.slice(0, 32)} className="t-body">
                  <Ph text={item} />
                </li>
              ))}
            </ul>
          </section>

          {study.retrospective ? (
            <section className="flex flex-col gap-6">
              <SectionHeading index={number("retrospective")}>What I&apos;d do differently</SectionHeading>
              <p className="t-body">
                <Ph text={study.retrospective} />
              </p>
            </section>
          ) : null}

          <section className="flex flex-col gap-6">
            <SectionHeading index={number("links")}>Repository and live demo</SectionHeading>
            {project.links.length ? (
              <ProjectLinks project={project} />
            ) : (
              <p className="t-body text-graphite">No public links for this one.</p>
            )}
          </section>
        </article>

        <Link
          href={`/projects/${next.slug}`}
          className="group mt-20 flex flex-wrap items-baseline justify-between gap-4 border-t border-rule pt-8"
        >
          <span className="t-eyebrow">Next project</span>
          <span className="t-card transition-colors duration-[var(--dur-micro)] group-hover:text-accent">
            {next.title}
            <span
              aria-hidden
              className="ml-2 inline-block transition-transform duration-[var(--dur-micro-slow)] ease-[var(--ease-enter)] group-hover:translate-x-1"
            >
              →
            </span>
          </span>
        </Link>
      </main>

      <SiteFooter />
    </>
  );
}
