"use client";

import { useCallback, useState } from "react";
import Avatar, { type AvatarExpression } from "./avatar";
import HomeChat from "./home-chat";
import Ph from "./ui/ph";
import { person } from "@/lib/content";

/*
  The hero is plain server-rendered text at full opacity: no entrance
  animation, no typewriter. The name is the LCP element on most screens, so
  nothing is allowed to delay or fade it.
*/
export default function HomeScene() {
  const [smiling, setSmiling] = useState(false);
  const [expression, setExpression] = useState<AvatarExpression>(null);

  const onTypingChange = useCallback((typing: boolean) => {
    setExpression(typing ? "attentive" : null);
  }, []);

  const { education, availability } = person;

  return (
    <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-x-14 gap-y-8 px-6 py-8 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:py-4">
      <div className="order-2 flex min-w-0 flex-col gap-6 lg:order-1">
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
      <div className="order-1 mx-auto aspect-square w-36 shrink-0 sm:w-44 lg:order-2 lg:w-[min(26rem,calc(100dvh-13rem))]">
        <Avatar smiling={smiling} expression={expression} />
      </div>
    </section>
  );
}
