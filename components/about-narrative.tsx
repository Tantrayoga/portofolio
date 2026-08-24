"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RevealLines from "./motion/reveal-lines";
import CountUp from "./motion/count-up";
import MediaSlot from "./media/media-slot";
import CanvasSequence from "./media/canvas-sequence";
import { EASE, prefersReducedMotion } from "@/lib/motion";
import { chapters } from "@/lib/content";
import { aboutMedia, type SequenceSlot } from "@/lib/media";

gsap.registerPlugin(ScrollTrigger);

/*
  Sticky media, scrolling copy — the workhorse pattern.

  The media column is a real sticky element and the copy column is taller, so
  the picture holds while the text moves past it. That's more robust than
  ScrollTrigger's pin (no pin-spacer, no layout takeover) and it degrades to a
  plain stack below `lg` simply by dropping `position: sticky`.

  Scroll position then drives, as scrubbers rather than played timelines:
    · layered parallax — the media drifts against the copy by a few percent
    · scale-through   — the media grows as its chapter exits, so the next
                        chapter emerges from inside it rather than after it
    · text beats      — each paragraph settles at its own scroll point

  Everything animated is transform. Body copy is never faded: half-opacity text
  mid-scrub is a genuine contrast failure for anyone who stops there, which is
  exactly what axe flagged on the previous pass.

  Mobile is not this with sticky removed and hoped for. Pinned scrubbing on a
  phone is a known disaster, so below `lg` the media becomes a full-width
  moment above its chapter, revealed once by clip-path, with no scrub at all.
*/
export default function AboutNarrative() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(chapters[0].id);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Progress and chapter tracking are worth having even with no choreography.
    const baseCtx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => setProgress(self.progress),
      });
      gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((section) => {
        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: (self) => self.isActive && setActive(section.id),
        });
      });
    }, root);

    if (prefersReducedMotion() || window.innerWidth < 1024) {
      return () => baseCtx.revert();
    }

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((section) => {
        const media = section.querySelector<HTMLElement>("[data-media]");

        if (media) {
          gsap.fromTo(
            media,
            { yPercent: 3.5 },
            {
              yPercent: -3.5,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          );

          gsap.fromTo(
            media,
            { scale: 1 },
            {
              scale: 1.08,
              ease: EASE.glide,
              scrollTrigger: {
                trigger: section,
                start: "bottom 80%",
                end: "bottom 15%",
                scrub: 1,
              },
            },
          );
        }

        gsap.utils.toArray<HTMLElement>("[data-beat]", section).forEach((el) => {
          gsap.fromTo(
            el,
            { y: 26 },
            {
              y: 0,
              ease: EASE.glide,
              scrollTrigger: {
                trigger: el,
                start: "top 92%",
                end: "top 62%",
                scrub: 1,
              },
            },
          );
        });
      });
    }, root);

    return () => {
      ctx.revert();
      baseCtx.revert();
    };
  }, []);

  return (
    <>
      <div
        aria-hidden
        className="fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-accent will-change-transform"
        style={{ transform: `scaleX(${progress})` }}
      />

      <div ref={rootRef} className="grid gap-12 lg:grid-cols-[13rem_1fr] lg:gap-14">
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
          {chapters.map((chapter, i) => {
            const slot = aboutMedia[chapter.id];
            const mediaRight = i % 2 === 1;

            return (
              <section
                key={chapter.id}
                id={chapter.id}
                data-chapter
                className="grid scroll-mt-28 items-start gap-8 py-14 lg:grid-cols-2 lg:gap-x-16 lg:py-0"
              >
                <div
                  className={`lg:sticky lg:top-[17vh] lg:flex lg:h-[66vh] lg:items-center ${
                    mediaRight ? "lg:order-2" : ""
                  }`}
                >
                  <figure data-media className="w-full will-change-transform">
                    {slot.kind === "sequence" ? (
                      <CanvasSequence slot={slot as SequenceSlot} />
                    ) : (
                      <MediaSlot slot={slot} />
                    )}
                    {slot.caption ? (
                      <figcaption className="t-meta mt-3">{slot.caption}</figcaption>
                    ) : null}
                  </figure>
                </div>

                <div
                  className={`flex flex-col justify-center lg:gap-[8vh] lg:py-[13vh] ${
                    mediaRight ? "lg:order-1" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-baseline gap-4">
                      <span className="t-meta text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="t-eyebrow">{chapter.label}</span>
                    </div>
                    <RevealLines
                      as="h2"
                      className="t-chapter mt-5 max-w-[20ch]"
                      lines={[chapter.title]}
                    />
                  </div>

                  <div className="mt-6 flex flex-col gap-5 lg:mt-0">
                    {chapter.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph.slice(0, 28)}
                        data-beat
                        className="t-body will-change-transform"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {chapter.stat ? (
                    <figure
                      data-beat
                      className="mt-9 flex flex-col gap-1 border-l-2 border-accent pl-6 will-change-transform lg:mt-0"
                    >
                      <CountUp value={chapter.stat.value} className="t-stat" />
                      <figcaption className="t-meta">{chapter.stat.caption}</figcaption>
                    </figure>
                  ) : null}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
