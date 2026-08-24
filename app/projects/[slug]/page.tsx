import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import RevealLines from "@/components/motion/reveal-lines";
import StaggerIn from "@/components/motion/stagger-in";
import Magnetic from "@/components/motion/magnetic";
import DetailHero from "@/components/detail-hero";
import { projects, projectBySlug } from "@/lib/content";
import { projectMedia } from "@/lib/media";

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

export default async function Page(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;
  const project = projectBySlug(slug);
  if (!project) notFound();

  const slot = projectMedia[project.slug];
  const index = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(index + 1) % projects.length];

  return (
    <>
      <SiteHeader current="/projects" />

      <main
        id="main"
        className="mx-auto w-full max-w-5xl flex-1 px-6 py-14 sm:px-8 sm:py-16"
      >
        <Link
          href="/projects"
          className="group inline-flex items-center gap-2 t-meta transition-colors duration-[var(--dur-micro)] hover:text-accent"
        >
          <span
            aria-hidden
            className="transition-transform duration-[var(--dur-micro-slow)] ease-[var(--ease-enter)] group-hover:-translate-x-1"
          >
            ←
          </span>
          All projects
        </Link>

        <div className="mt-10 flex max-w-[52ch] flex-col gap-5">
          <p className="t-eyebrow">{project.date}</p>
          <RevealLines as="h1" className="t-page" lines={[project.title]} />
          <p className="t-lead">{project.description}</p>
        </div>

        {slot ? <DetailHero slug={project.slug} slot={slot} /> : null}

        <div className="mt-14 grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_16rem]">
          <StaggerIn className="flex flex-col gap-10">
            {(project.detail ?? []).map((section) => (
              <section key={section.heading} className="flex flex-col gap-3">
                <h2 className="t-card">{section.heading}</h2>
                <p className="t-body">{section.body}</p>
              </section>
            ))}
          </StaggerIn>

          <aside className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start">
            {project.role ? (
              <div className="flex flex-col gap-2">
                <h2 className="t-eyebrow">Role</h2>
                <p className="text-sm">{project.role}</p>
              </div>
            ) : null}

            <div className="flex flex-col gap-2">
              <h2 className="t-eyebrow">Built with</h2>
              <ul className="t-meta flex flex-wrap gap-x-3 gap-y-1">
                {project.tech.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="t-eyebrow">Links</h2>
              <ul className="flex flex-col gap-2">
                {project.links.map((link) => (
                  <li key={link.label} className="flex flex-col">
                    <Magnetic strength={4} radius={44}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group text-sm transition-colors duration-[var(--dur-micro)] hover:text-accent"
                      >
                        {link.label}
                        <span
                          aria-hidden
                          className="ml-1 inline-block transition-transform duration-[var(--dur-micro-slow)] ease-[var(--ease-enter)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        >
                          ↗
                        </span>
                      </a>
                    </Magnetic>
                    {link.note ? <span className="t-meta">{link.note}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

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
