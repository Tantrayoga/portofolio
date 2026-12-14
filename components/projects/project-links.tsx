import Ph from "../ui/ph";
import { ArrowUpRight } from "../ui/icons";
import { isPlaceholder } from "@/lib/placeholder";
import type { Project } from "@/lib/content";

/*
  Repository and demo links. A link whose URL is still a placeholder is shown
  as text with the placeholder chip, never as an anchor to nowhere.
*/
export default function ProjectLinks({
  project,
  className,
}: {
  project: Pick<Project, "links" | "title">;
  className?: string;
}) {
  if (!project.links.length) return null;
  return (
    <ul className={`flex flex-wrap items-center gap-x-6 gap-y-2 ${className ?? ""}`}>
      {project.links.map((link) => (
        <li key={link.label} className="flex flex-wrap items-baseline gap-x-2">
          {isPlaceholder(link.href) ? (
            <span className="inline-flex min-h-6 items-center gap-1.5 text-sm text-graphite">
              {link.label} <Ph text={link.href} />
            </span>
          ) : (
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex min-h-6 items-center gap-1 text-sm text-ink underline decoration-rule underline-offset-4 transition-colors duration-[var(--dur-micro)] hover:text-accent hover:decoration-accent"
            >
              {link.label}
              <span className="sr-only"> — {project.title}</span>
              <ArrowUpRight className="h-3 w-3 transition-transform duration-[var(--dur-micro-slow)] ease-[var(--ease-enter)] group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
            </a>
          )}
          {link.note ? <span className="t-meta">({link.note})</span> : null}
        </li>
      ))}
    </ul>
  );
}
