"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RevealLines from "./motion/reveal-lines";
import CountUp from "./motion/count-up";
import { EASE, prefersReducedMotion } from "@/lib/motion";
import { chapters } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger);

/*
  Scroll-scrubbed narrative.

  Each chapter pins and its contents are driven by scroll position through a
  numeric scrub (1 — a one-second catch-up), not `scrub: true`. Because the
  timeline is scrubbed rather than played, scrolling back up genuinely reverses
  it instead of replaying.

  Under reduced motion every trigger is skipped and the chapters are plain
  stacked sections.
*/
export default function AboutNarrative() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(chapters[0].id);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>("[data-chapter]");

      sections.forEach((section) => {
        const body = section.querySelector("[data-chapter-body]");
        const stat = section.querySelector("[data-chapter-stat]");

        // Pin the chapter and scrub its contents across the pinned distance.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=90%",
            pin: true,
            pinSpacing: true,
            scrub: 1,
            anticipatePin: 1,
            onToggle: (self) => self.isActive && setActive(section.id),
          },
        });

        if (body) {
          // Floor the opacity at 0.55: a reader who stops mid-scrub must still
          // be able to read the paragraph. The y-move carries the motion.
          tl.fromTo(
            body,
            { y: 34, opacity: 0.55 },
            { y: 0, opacity: 1, ease: EASE.glide, duration: 1 },
            0,
          );
        }
        if (stat) {
          tl.fromTo(
            stat,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, ease: EASE.glide, duration: 0.8 },
            0.25,
          );
        }
      });

      // Reading progress across the whole narrative.
      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => setProgress(self.progress),
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Reading progress — a long narrative shouldn't feel endless. */}
      <div
        aria-hidden
        className="fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-accent will-change-transform"
        style={{ transform: `scaleX(${progress})` }}
      />

      <div ref={rootRef} className="grid gap-12 lg:grid-cols-[14rem_1fr] lg:gap-20">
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
                      className={`-ml-px flex items-baseline gap-3 border-l-2 py-2.5 pl-4 text-sm transition-colors duration-[var(--dur-micro-slow)] ${
                        isActive
                          ? "border-accent text-ink"
                          : "border-transparent text-graphite hover:text-ink"
                      }`}
                    >
                      <span className="t-meta">{String(i + 1).padStart(2, "0")}</span>
                      {chapter.title}
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>

        <div className="flex flex-col">
          {chapters.map((chapter, i) => (
            <section
              key={chapter.id}
              id={chapter.id}
              data-chapter
              className="flex min-h-[62vh] scroll-mt-28 flex-col justify-center py-16"
            >
              <div className="flex items-baseline gap-4">
                <span className="t-meta text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="t-eyebrow">{chapter.label}</span>
              </div>

              <RevealLines
                as="h2"
                className="t-chapter mt-5 max-w-[22ch]"
                lines={[chapter.title]}
              />

              <div
                data-chapter-body
                className="mt-6 flex flex-col gap-5 will-change-transform"
              >
                {chapter.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 28)} className="t-body">
                    {paragraph}
                  </p>
                ))}
              </div>

              {chapter.stat ? (
                <figure
                  data-chapter-stat
                  className="mt-9 flex flex-col gap-1 border-l-2 border-accent pl-6 will-change-transform"
                >
                  <CountUp value={chapter.stat.value} className="t-stat" />
                  <figcaption className="t-meta">{chapter.stat.caption}</figcaption>
                </figure>
              ) : null}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
