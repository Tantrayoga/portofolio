import Link from "next/link";
import { featuredProjects } from "@/lib/content";

export default function WorkStrip() {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex items-baseline justify-between gap-6">
        <h2 className="t-eyebrow">Selected work</h2>
        <Link
          href="/projects"
          className="group text-sm text-mist hover:text-turmeric transition-colors duration-200"
        >
          All projects
          <span
            aria-hidden
            className="inline-block ml-1.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
          >
            →
          </span>
        </Link>
      </div>

      <ul className="flex flex-col">
        {featuredProjects.map((project) => (
          <li key={project.slug}>
            <Link
              href={`/projects#${project.slug}`}
              className="group grid gap-x-8 gap-y-3 border-t border-line py-7 sm:grid-cols-[1fr_auto] transition-colors duration-300 hover:border-turmeric"
            >
              <div className="flex flex-col gap-2.5">
                <h3 className="t-tile flex items-center gap-2.5">
                  {project.title}
                  <span
                    aria-hidden
                    className="text-turmeric opacity-0 -translate-x-2 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-x-0"
                  >
                    →
                  </span>
                </h3>
                <p className="text-mist text-[0.9375rem] leading-relaxed max-w-[62ch]">
                  {project.blurb}
                </p>
                <ul className="t-meta flex flex-wrap gap-x-3 gap-y-1 pt-1">
                  {project.tech.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
              <span className="t-meta sm:text-right sm:pt-1 whitespace-nowrap">
                {project.date}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
