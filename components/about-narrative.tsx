"use client";

import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CountUp from "./motion/count-up";
import RevealLines from "./motion/reveal-lines";
import MediaSlot from "./media/media-slot";
import TerminalWindow from "./about/terminal-window";
import Collage from "./about/collage";
import Portal from "./ui/portal";
import { chapters, type Chapter } from "@/lib/content";
import { aboutMedia } from "@/lib/media";
import { prefersReducedMotion } from "@/lib/motion";
import { useReducedMotionPref } from "@/lib/prefs";
import { useMediaQuery } from "@/lib/use-media";

gsap.registerPlugin(ScrollTrigger);

/*
  The About scroll narrative. Two render paths over the same data.

  Desktop with motion on: a pinned, scrubbed deck. The root holds one screen
  of scroll per chapter and a `position: sticky` viewport stays put while
  GSAP scrubs each chapter's card up over the one beneath it. Sticky rather
  than ScrollTrigger's `pin: true` because it holds the element with no
  pin-spacer and no layout takeover, and because the browser keeps doing the
  scrolling: native scrollbar, native momentum, no scroll-jacking.

  Everything scrubbed is `transform` or `opacity` (translate3d, scale,
  rotate). The first version wiped cards open with `clip-path`, which repaints
  the whole card on every scroll frame; sliding the card on the compositor
  costs nothing per frame. Text is moved, never faded, so a paragraph is never
  left at a contrast-failing half opacity mid-scroll.

  Mobile, reduced motion, or no JavaScript: a plain vertical reading flow. No
  pinning, no scrub.

  Both paths are in the server HTML and CSS picks one before hydration (see
  `.about-pinned` / `.about-stacked` in globals.css), so the layout does not
  jump when JavaScript arrives. After hydration only the active path is kept.
*/
const subscribeNever = () => () => {};

export default function AboutNarrative() {
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const wide = useMediaQuery("(min-width: 1024px)");
  const reduced = useReducedMotionPref();
  const pinned = wide && !reduced;

  return (
    <>
      <div className={hydrated ? undefined : "about-pinned js-only"}>
        {!hydrated || pinned ? <PinnedNarrative active={hydrated && pinned} /> : null}
      </div>
      <div className={hydrated ? undefined : "about-stacked no-js-show"}>
        {!hydrated || !pinned ? <StackedNarrative /> : null}
      </div>
    </>
  );
}

/* --- Shared chapter copy -------------------------------------------------- */

function ChapterHeading({ chapter, index }: { chapter: Chapter; index: number }) {
  return (
    <div className="flex items-baseline gap-4">
      <span className="t-meta text-accent">{String(index + 1).padStart(2, "0")}</span>
      <span className="t-eyebrow">{chapter.label}</span>
    </div>
  );
}

const linkClass =
  "t-meta inline-flex min-h-6 w-fit items-center text-accent underline decoration-accent/40 underline-offset-4 transition-colors duration-[var(--dur-micro)] hover:decoration-accent";

/* --- Desktop: pinned, scrubbed deck ------------------------------------- */

function PinnedNarrative({ active }: { active: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const lineRefs = useRef<HTMLElement[][]>(chapters.map(() => []));
  const collageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [current, setCurrent] = useState(chapters[0].id);

  // Stable per-chapter ref callbacks. Lines register themselves at commit
  // time, so nothing reads or resets a ref during render.
  const registerLine = useMemo(
    () =>
      chapters.map((_, i) => (el: HTMLElement | null) => {
        if (el && !lineRefs.current[i].includes(el)) lineRefs.current[i].push(el);
      }),
    [],
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !active || prefersReducedMotion()) return;

    // Height is set in pixels off window.innerHeight, in the same breath as
    // the segment maths that depends on it. Trusting a CSS `vh` string to
    // land on exactly the same number breaks under page zoom and rounding,
    // and shows up as the last chapter running out of scroll.
    const setRootHeight = () => {
      root.style.height = `${(chapters.length + 1) * window.innerHeight}px`;
    };
    setRootHeight();

    const ctx = gsap.context(() => {
      // A sticky child stays stuck for (root height - one viewport) of
      // scroll, so each chapter gets an equal slice of that range.
      const segment = () => (root.offsetHeight - window.innerHeight) / chapters.length;

      chapters.forEach((chapter, i) => {
        const panel = panelRefs.current[i];
        const below = i > 0 ? panelRefs.current[i - 1] : null;
        const lines = lineRefs.current[i];
        const prints = collageRefs.current[i]?.querySelectorAll<HTMLElement>("[data-collage-img]");

        // Each segment is: hold the current card (DWELL), then bring the next
        // one in. Without the hold a card would start being covered the
        // moment it arrived.
        const DWELL = 0.4;

        // The chapter counter flips when the incoming card is mostly in.
        ScrollTrigger.create({
          trigger: root,
          start: () => `top+=${Math.max(0, i - 1 + 0.7) * segment()} top`,
          end: () => `top+=${(i + 0.7) * segment()} top`,
          onToggle: (self) => {
            if (self.isActive) setCurrent(chapter.id);
          },
        });

        // The first card is already in place; it has nothing to scrub in.
        if (i === 0) return;

        const tl = gsap.timeline({
          defaults: { ease: "none", force3D: true },
          scrollTrigger: {
            trigger: root,
            start: () => `top+=${(i - 1) * segment()} top`,
            end: () => `top+=${i * segment()} top`,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        // Pin the timeline's length to exactly one segment.
        tl.to({}, { duration: 1 }, 0);

        // The card slides up over the previous one: translate3d only. The
        // server HTML parks it with a CSS transform; hand that over to GSAP as
        // yPercent first, or the two offsets would add up.
        if (panel) {
          gsap.set(panel, { y: 0, yPercent: 100 });
          tl.fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 0.45 }, DWELL);
        }

        // The card underneath settles back a little as it is covered.
        if (below?.firstElementChild) {
          tl.fromTo(
            below.firstElementChild,
            { scale: 1 },
            { scale: 0.95, duration: 0.45, transformOrigin: "50% 40%" },
            DWELL,
          );
        }

        // Text rises out of its mask. Moved, never faded.
        if (lines.length) {
          tl.fromTo(
            lines,
            { yPercent: 110 },
            { yPercent: 0, stagger: 0.04, duration: 0.28 },
            DWELL + 0.2,
          );
        }

        // Prints drop onto the table with a slight, alternating tilt.
        if (prints && prints.length) {
          tl.fromTo(
            prints,
            { yPercent: 22, rotate: -5, opacity: 0 },
            {
              yPercent: 0,
              rotate: (index: number) => (index % 2 === 0 ? 1.5 : -3),
              opacity: 1,
              stagger: 0.08,
              duration: 0.3,
            },
            DWELL + 0.18,
          );
        }
      });
    }, root);

    const onResize = () => {
      setRootHeight();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
      root.style.height = "";
    };
  }, [active]);

  return (
    <div ref={rootRef} style={{ height: `${(chapters.length + 1) * 100}vh` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        <nav
          aria-label="Chapter progress"
          className="absolute left-6 top-1/2 z-20 hidden -translate-y-1/2 xl:block"
        >
          <ol className="flex flex-col gap-3 border-l border-rule pl-4">
            {chapters.map((chapter, i) => (
              <li key={chapter.id} aria-current={chapter.id === current ? "step" : undefined}>
                <span
                  className={`t-meta block transition-colors duration-[var(--dur-micro-slow)] ${
                    chapter.id === current ? "text-accent" : ""
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                  <span className="sr-only"> {chapter.title}</span>
                </span>
              </li>
            ))}
          </ol>
        </nav>

        {chapters.map((chapter, i) => {
          const slot = aboutMedia[chapter.id];
          const mediaRight = i % 2 === 1;

          return (
            <section
              key={chapter.id}
              ref={(el) => {
                panelRefs.current[i] = el;
              }}
              aria-labelledby={`chapter-${chapter.id}`}
              className="absolute inset-0 border-t border-rule bg-paper will-change-transform"
              // Cards after the first start below the fold, in the HTML, so
              // nothing flashes stacked before the timelines attach.
              style={{ zIndex: i + 1, transform: i === 0 ? undefined : "translate3d(0, 100%, 0)" }}
            >
              <div className="mx-auto grid h-full w-full max-w-6xl items-center gap-14 px-8 lg:grid-cols-2 xl:px-20">
                <div className={mediaRight ? "lg:order-2" : ""}>
                  {chapter.id === "projects" || !slot ? (
                    <TerminalWindow />
                  ) : (
                    <div
                      ref={(el) => {
                        collageRefs.current[i] = el;
                      }}
                      className={slot.aspect === "4/5" || slot.aspect === "1/1" ? "mx-auto max-w-[24rem]" : ""}
                    >
                      <Collage slot={slot} />
                    </div>
                  )}
                </div>

                <div className={`flex flex-col gap-6 ${mediaRight ? "lg:order-1" : ""}`}>
                  <div>
                    <ChapterHeading chapter={chapter} index={i} />
                    <h2 id={`chapter-${chapter.id}`} className="t-chapter mt-5 max-w-[20ch]">
                      <span className="block overflow-hidden pb-[0.1em]">
                        <span ref={registerLine[i]} className="block will-change-transform">
                          {chapter.title}
                        </span>
                      </span>
                    </h2>
                  </div>

                  <div className="flex flex-col gap-5">
                    {chapter.paragraphs.map((paragraph) => (
                      <p key={paragraph.slice(0, 28)} className="t-body overflow-hidden pb-[0.1em]">
                        <span ref={registerLine[i]} className="block will-change-transform">
                          {paragraph}
                        </span>
                      </p>
                    ))}
                  </div>

                  {chapter.stat ? (
                    <figure className="mt-2 flex flex-col gap-1 border-l-2 border-accent pl-6">
                      <span className="overflow-hidden pb-[0.1em]">
                        <span ref={registerLine[i]} className="block will-change-transform">
                          <CountUp value={chapter.stat.value} className="t-stat" />
                        </span>
                      </span>
                      <figcaption className="t-meta">{chapter.stat.caption}</figcaption>
                    </figure>
                  ) : null}

                  {chapter.link ? (
                    <span className="overflow-hidden pb-[0.1em]">
                      <a
                        ref={registerLine[i]}
                        href={chapter.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClass}
                      >
                        {chapter.link.label} ↗
                      </a>
                    </span>
                  ) : null}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* --- Mobile / reduced motion / no JS: plain reading flow ---------------- */

function StackedNarrative() {
  const barRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // A reading-progress hairline. scaleX on the compositor, no state.
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        },
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <>
      <Portal>
        <div
          ref={barRef}
          aria-hidden
          className="fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-accent will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </Portal>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-20 px-6 sm:px-8">
        {chapters.map((chapter, i) => {
          const slot = aboutMedia[chapter.id];

          return (
            <section
              key={chapter.id}
              aria-labelledby={`chapter-stacked-${chapter.id}`}
              className="flex flex-col gap-8"
            >
              <div className={slot && (slot.aspect === "4/5" || slot.aspect === "1/1") ? "max-w-sm" : "w-full"}>
                {chapter.id === "projects" || !slot ? (
                  <TerminalWindow />
                ) : (
                  <>
                    <MediaSlot slot={slot} rounded="rounded-xl" />
                    {slot.caption ? <p className="t-meta mt-3">{slot.caption}</p> : null}
                  </>
                )}
              </div>

              <div>
                <ChapterHeading chapter={chapter} index={i} />
                <RevealLines
                  as="h2"
                  id={`chapter-stacked-${chapter.id}`}
                  className="t-chapter mt-5 max-w-[20ch]"
                  lines={[chapter.title]}
                />
              </div>

              <div className="flex flex-col gap-5">
                {chapter.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 28)} className="t-body">
                    {paragraph}
                  </p>
                ))}
              </div>

              {chapter.stat ? (
                <figure className="flex flex-col gap-1 border-l-2 border-accent pl-6">
                  <CountUp value={chapter.stat.value} className="t-stat" />
                  <figcaption className="t-meta">{chapter.stat.caption}</figcaption>
                </figure>
              ) : null}

              {chapter.link ? (
                <a
                  href={chapter.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {chapter.link.label} ↗
                </a>
              ) : null}
            </section>
          );
        })}
      </div>
    </>
  );
}
