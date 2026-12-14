"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import MediaSlot from "./media/media-slot";
import ArchitectureDiagram from "./projects/architecture-diagram";
import Metrics from "./projects/metrics";
import ProjectLinks from "./projects/project-links";
import Ph from "./ui/ph";
import { StackBadges } from "./ui/stack-badge";
import { DUR } from "@/lib/motion";
import type { Project } from "@/lib/content";
import { diagramFor } from "@/lib/architecture";
import { projectMedia, isFilled } from "@/lib/media";
import { writeMorphOrigin } from "@/lib/morph";

const easeEnter = [0.16, 1, 0.3, 1] as const;

function dispatchMood(smiling: boolean) {
  window.dispatchEvent(new CustomEvent("avatar:mood", { detail: smiling }));
}

/*
  What a card shows in its media box, in order of preference: the project's
  real screenshot; otherwise its architecture diagram, drawn from the same
  data as the case study. A project with neither gets a text-only card, not
  an empty frame.
*/
function hasCardMedia(project: Project) {
  const slot = projectMedia[project.slug];
  return Boolean((slot && isFilled(slot)) || diagramFor(project.slug));
}

function CardMedia({
  project,
  hovered,
}: {
  project: Project;
  hovered: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const slot = projectMedia[project.slug];
  const diagram = diagramFor(project.slug);

  if (slot && isFilled(slot)) {
    return <MediaSlot slot={slot} playing={hovered} rounded="rounded-none" />;
  }
  if (diagram) {
    return (
      <div className="bg-paper p-3 sm:p-5" style={{ aspectRatio: "16 / 10" }}>
        <ArchitectureDiagram
          diagram={diagram}
          idPrefix={`card-${uid}`}
          className="block h-full w-full"
        />
      </div>
    );
  }
  return null;
}

/*
  One hover target for the whole card, so nested zones can't fight each other.
  The card lifts and the media scales inside its crop: transform only.
  `flagship` gives the lead project a two-column layout at desktop width, so
  the list reads as a hierarchy rather than a grid of equals.
*/
export default function ProjectCard({
  project,
  flagship = false,
}: {
  project: Project;
  flagship?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const mediaRef = useRef<HTMLAnchorElement>(null);
  const withMedia = hasCardMedia(project);
  // A panoramic image (two charts side by side) is unreadable in a half-width
  // column, so it spans the card above the text instead.
  const panoramic = projectMedia[project.slug]?.aspect === "21/9";

  return (
    <motion.article
      id={project.slug}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={{ y: hovered ? -4 : 0 }}
      transition={{ duration: DUR.microSlow, ease: easeEnter }}
      className={`grid gap-6 rounded-2xl border border-rule bg-card p-6 will-change-transform sm:p-8 ${
        flagship && withMedia && !panoramic
          ? "lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-10"
          : ""
      }`}
    >
      {withMedia ? (
        <Link
          ref={mediaRef}
          href={`/projects/${project.slug}`}
          aria-label={`${project.title} — open the case study`}
          tabIndex={-1}
          onClick={() => {
            const r = mediaRef.current?.getBoundingClientRect();
            if (r) writeMorphOrigin(project.slug, r);
          }}
          onMouseEnter={() => dispatchMood(true)}
          onMouseLeave={() => dispatchMood(false)}
          className={`block overflow-hidden rounded-xl border border-rule ${flagship ? "self-start lg:self-center" : "self-start"}`}
        >
          <motion.div
            animate={{ scale: hovered ? 1.03 : 1 }}
            transition={{ duration: DUR.base, ease: easeEnter }}
            className="will-change-transform"
          >
            <CardMedia project={project} hovered={hovered} />
          </motion.div>
        </Link>
      ) : null}

      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <p className="t-eyebrow">
              {flagship ? `Flagship · ${project.role.split(" — ")[0]}` : project.role.split(" — ")[0]}
            </p>
            <p className="t-meta">
              <Ph text={project.date} />
            </p>
          </div>
          <h3>
            <Link
              href={`/projects/${project.slug}`}
              className={`${flagship ? "t-chapter" : "t-card"} transition-colors duration-[var(--dur-micro)] hover:text-accent`}
            >
              {project.title}
            </Link>
          </h3>
          <p className="t-body text-[1rem]">{project.description}</p>
        </div>

        <Metrics metrics={project.metrics} size="sm" />

        <div className="mt-auto flex flex-col gap-4 border-t border-rule pt-5">
          <StackBadges tech={project.tech} />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex min-h-6 items-center gap-1 text-sm font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
            >
              Read the case study <span aria-hidden>→</span>
              <span className="sr-only"> for {project.title}</span>
            </Link>
            <ProjectLinks project={project} />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

/** Lighter row for the archive. Same hover language, less of it. */
export function ProjectRow({ project }: { project: Project }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.article
      id={project.slug}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={{ x: hovered ? 4 : 0 }}
      transition={{ duration: DUR.microSlow, ease: easeEnter }}
      className="grid gap-x-8 gap-y-4 border-t border-rule py-7 will-change-transform md:grid-cols-[1fr_auto]"
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h3 className="t-card">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-colors duration-[var(--dur-micro)] hover:text-accent"
            >
              {project.title}
            </Link>
          </h3>
          <p className="t-meta">
            <Ph text={project.date} />
          </p>
        </div>
        <p className="max-w-[64ch] text-[0.9375rem] text-graphite">
          {project.description}
        </p>
        <StackBadges tech={project.tech} className="pt-1" />
      </div>
      <div className="md:pt-1.5">
        <ProjectLinks project={project} />
      </div>
    </motion.article>
  );
}
