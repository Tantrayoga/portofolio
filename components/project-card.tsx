"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import MediaSlot from "./media/media-slot";
import ProjectMedia from "./project-media";
import Magnetic from "./motion/magnetic";
import RevealLines from "./motion/reveal-lines";
import { DUR, STAGGER } from "@/lib/motion";
import type { Project } from "@/lib/content";
import { projectMedia, isFilled } from "@/lib/media";
import { writeMorphOrigin } from "@/lib/morph";

const easeEnter = [0.16, 1, 0.3, 1] as const;

function Links({ project }: { project: Project }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {project.links.map((link) => (
        <li key={link.label} className="flex items-baseline gap-2">
          <Magnetic strength={5} radius={50}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link text-sm text-ink transition-colors duration-[var(--dur-micro)] hover:text-accent"
            >
              {link.label}
              <span className="sr-only"> — {project.title}</span>
              <span
                aria-hidden
                className="ml-1 inline-block transition-transform duration-[var(--dur-micro-slow)] ease-[var(--ease-enter)] group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
              >
                ↗
              </span>
            </a>
          </Magnetic>
          {link.note ? <span className="t-meta">({link.note})</span> : null}
        </li>
      ))}
    </ul>
  );
}

/*
  One hover target for the whole card, so nested zones can't fight each other.
  On hover: the card lifts, the media scales inside its overflow-hidden crop,
  and the tech tags stagger in. On exit everything returns on the softer exit
  curve rather than snapping.
*/
export default function ProjectCard({ project }: { project: Project }) {
  const [hovered, setHovered] = useState(false);
  const mediaRef = useRef<HTMLAnchorElement>(null);
  const slot = projectMedia[project.slug];
  const filled = slot ? isFilled(slot) : false;

  return (
    <motion.article
      id={project.slug}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={{ y: hovered ? -4 : 0 }}
      transition={{ duration: DUR.microSlow, ease: easeEnter }}
      className="scroll-mt-28 flex flex-col gap-6 rounded-2xl border border-rule bg-card p-6 will-change-transform sm:p-8"
    >
      {slot ? (
        <Link
          ref={mediaRef}
          href={`/projects/${project.slug}`}
          aria-label={`${project.title} — read more`}
          data-cursor="view"
          onClick={() => {
            const r = mediaRef.current?.getBoundingClientRect();
            if (r) writeMorphOrigin(project.slug, r);
          }}
          className="block overflow-hidden rounded-xl"
        >
          <motion.div
            animate={{ scale: hovered ? 1.035 : 1 }}
            transition={{ duration: DUR.base, ease: easeEnter }}
            className="will-change-transform"
          >
            {filled && project.media ? (
              <ProjectMedia media={project.media} title={project.title} playing={hovered} />
            ) : (
              <MediaSlot slot={slot} playing={hovered} rounded="rounded-none" />
            )}
          </motion.div>
        </Link>
      ) : null}

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3>
            <Link
              href={`/projects/${project.slug}`}
              className="t-card transition-colors duration-[var(--dur-micro)] hover:text-accent"
            >
              {project.title}
            </Link>
          </h3>
          <p className="t-meta">{project.date}</p>
        </div>
        <p className="t-body text-[1rem]">{project.description}</p>
      </div>

      <div className="flex flex-col gap-5 border-t border-rule pt-5">
        <ul className="t-meta flex flex-wrap gap-x-3 gap-y-1">
          {project.tech.map((tech, i) => (
            <motion.li
              key={tech}
              animate={{ y: hovered ? -2 : 0 }}
              transition={{
                duration: DUR.microSlow,
                ease: easeEnter,
                delay: hovered ? i * STAGGER.chars : 0,
              }}
              className="will-change-transform"
            >
              {tech}
            </motion.li>
          ))}
        </ul>
        <Links project={project} />
      </div>
    </motion.article>
  );
}

/** Lighter row for the full list. Same hover language, less of it. */
export function ProjectRow({ project }: { project: Project }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.article
      id={project.slug}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={{ x: hovered ? 4 : 0 }}
      transition={{ duration: DUR.microSlow, ease: easeEnter }}
      className="scroll-mt-28 grid gap-x-6 gap-y-3 border-t border-rule py-6 will-change-transform sm:grid-cols-[1fr_auto]"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h3 className="text-lg font-medium">
          <Link
            href={`/projects/${project.slug}`}
            className="transition-colors duration-[var(--dur-micro)] hover:text-accent"
          >
            {project.title}
          </Link>
        </h3>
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
        <Links project={project} />
      </div>
    </motion.article>
  );
}
