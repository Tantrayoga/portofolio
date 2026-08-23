"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import Reveal from "./reveal";
import { chapters } from "@/lib/content";

export default function AboutNarrative() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(chapters[0].id);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.4,
  });

  // Track which chapter sits on the reading line, for the sticky rail.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: [0, 0.2, 0.5, 1] },
    );

    Object.values(sectionRefs.current).forEach((n) => n && observer.observe(n));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <motion.div
        aria-hidden
        style={{ scaleX: reduceMotion ? 1 : progress }}
        className="fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-accent"
      />

      <div className="grid gap-12 lg:grid-cols-[14rem_1fr] lg:gap-20">
        <aside className="hidden lg:block">
          <nav aria-label="Chapters" className="sticky top-24">
            <ol className="flex flex-col border-l border-rule">
              {chapters.map((chapter, i) => {
                const isActive = chapter.id === active;
                return (
                  <li key={chapter.id}>
                    <a
                      href={`#${chapter.id}`}
                      aria-current={isActive ? "step" : undefined}
                      className={`-ml-px flex items-baseline gap-3 border-l-2 py-2.5 pl-4 text-sm transition-colors duration-300 ${
                        isActive
                          ? "border-accent text-ink"
                          : "border-transparent text-graphite hover:text-ink"
                      }`}
                    >
                      <span className="t-meta">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {chapter.title}
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>

        <div className="flex flex-col gap-24 sm:gap-28">
          {chapters.map((chapter, i) => (
            <section
              key={chapter.id}
              id={chapter.id}
              ref={(el: HTMLElement | null) => {
                sectionRefs.current[chapter.id] = el;
              }}
              className="scroll-mt-28"
            >
              <Reveal className="flex flex-col gap-6">
                <div className="flex items-baseline gap-4">
                  <span className="t-meta text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="t-eyebrow">{chapter.label}</span>
                </div>

                <h2 className="t-chapter max-w-[22ch]">{chapter.title}</h2>

                <div className="flex flex-col gap-5">
                  {chapter.paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 28)} className="t-body">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </Reveal>

              {chapter.stat ? (
                <Reveal
                  as="figure"
                  delay={120}
                  className="mt-8 flex flex-col gap-1 border-l-2 border-accent pl-6"
                >
                  <span className="t-stat">{chapter.stat.value}</span>
                  <figcaption className="t-meta">
                    {chapter.stat.caption}
                  </figcaption>
                </Reveal>
              ) : null}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
