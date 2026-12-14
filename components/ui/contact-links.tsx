"use client";

import { links } from "@/lib/content";
import { copyText } from "@/lib/toast";
import { ArrowUpRight, CopyIcon } from "./icons";

const linkClass =
  "group inline-flex min-h-6 items-center gap-1 text-sm text-ink underline decoration-rule underline-offset-4 transition-colors duration-[var(--dur-micro)] hover:text-accent hover:decoration-accent";

/*
  The recruiter row: résumé, GitHub, LinkedIn and email with one-click copy.
  One component so the home screen and every footer can never disagree.
*/
export default function ContactLinks({ className }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${className ?? ""}`}>
      {links.resume ? (
        <li>
          <a href={links.resume} target="_blank" rel="noopener noreferrer" className={linkClass}>
            Résumé <span className="t-meta">PDF</span>
          </a>
        </li>
      ) : null}
      <li>
        <a href={links.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
          GitHub <ArrowUpRight className="h-3 w-3 text-graphite group-hover:text-accent" />
        </a>
      </li>
      <li>
        <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
          LinkedIn <ArrowUpRight className="h-3 w-3 text-graphite group-hover:text-accent" />
        </a>
      </li>
      <li className="flex items-center gap-1.5">
        <a href={`mailto:${links.email}`} className={`${linkClass} t-num`}>
          {links.email}
        </a>
        <button
          type="button"
          onClick={() => copyText(links.email, "Email copied")}
          aria-label="Copy email address"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-rule bg-card text-graphite transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent"
        >
          <CopyIcon className="h-3.5 w-3.5" />
        </button>
      </li>
    </ul>
  );
}
