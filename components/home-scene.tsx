"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import Avatar, { type AvatarExpression } from "./avatar";
import HomeChat from "./home-chat";
import Ph from "./ui/ph";
import { flagshipProjects, person } from "@/lib/content";

/*
  The hero is plain server-rendered text at full opacity: no entrance
  animation, no typewriter. The name is the LCP element on most screens, so
  nothing is allowed to delay or fade it.

  The flagship list sits under the avatar so the best work, with its headline
  number, is visible without a click, and the page still fits on one screen.
*/
export default function HomeScene() {
  const [smiling, setSmiling] = useState(false);
  const [expression, setExpression] = useState<AvatarExpression>(null);

  const onTypingChange = useCallback((typing: boolean) => {
    setExpression(typing ? "attentive" : null);
  }, []);

  const { education, availability } = person;

  return (
    <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-x-14 gap-y-8 px-6 py-8 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:grid-rows-[1fr_auto] lg:py-4">
      <div className="order-2 flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <p className="t-meta inline-flex w-fit max-w-full items-center gap-2.5 rounded-full border border-rule bg-card py-1.5 pl-3 pr-3.5 text-ink">
          <span aria-hidden className="relative flex h-2 w-2 shrink-0">
            <span className="status-ping absolute inset-0 rounded-full" style={{ background: "var(--ok)" }} />
            <span className="relative h-2 w-2 rounded-full" style={{ background: "var(--ok)" }} />
          </span>
          <span>
            <Ph text={availability.status} />
          </span>
        </p>

        <div className="flex flex-col gap-4">
          <p className="t-eyebrow">Goes by {person.shortName}</p>
          <h1
            className="t-display text-balance"
            style={{ fontSize: "clamp(2.25rem, 4.6vw, 3.75rem)", lineHeight: 1.02 }}
          >
            {person.name}
          </h1>
          <p className="t-lead max-w-[44ch] text-balance">{person.positioning}</p>
          <p className="t-meta max-w-[60ch]">
            {education.year} · {education.school} ({education.campus}) · {education.program} ·{" "}
            {education.minor}
          </p>
        </div>

        <div className="js-only">
          <HomeChat onHoverChange={setSmiling} onTypingChange={onTypingChange} />
        </div>
      </div>

      {/* 1:1 box reserved up front, so the avatar's images cause no shift. */}
      <div className="order-1 mx-auto aspect-square w-36 shrink-0 self-end sm:w-44 lg:col-start-2 lg:row-start-1 lg:w-[min(22rem,calc(100dvh-24rem))]">
        <Avatar smiling={smiling} expression={expression} />
      </div>

      <nav aria-labelledby="home-flagship" className="order-3 w-full min-w-0 lg:col-start-2 lg:row-start-2">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="home-flagship" className="t-eyebrow">
            Flagship work
          </h2>
          <Link
            href="/projects"
            className="t-meta inline-flex min-h-6 items-center text-ink underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
          >
            All projects →
          </Link>
        </div>
        <ul className="mt-2 border-t border-rule">
          {flagshipProjects.map((project) => {
            const [lead] = project.metrics;
            return (
              <li key={project.slug} className="border-b border-rule">
                <Link
                  href={`/projects/${project.slug}`}
                  className="group flex min-h-11 items-center justify-between gap-4 py-2.5"
                >
                  <span className="min-w-0">
                    <span className="t-card block text-[1.0625rem] transition-colors duration-[var(--dur-micro)] group-hover:text-accent">
                      {project.title}
                    </span>
                    <span className="t-meta block truncate">{project.role}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="t-num block text-[0.9375rem] text-ink">{lead.value}</span>
                    <span className="t-meta block">{lead.label}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </section>
  );
}
