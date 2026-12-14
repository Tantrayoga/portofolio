"use client";

import { useEffect, useRef, useState } from "react";
import { terminalSessions } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";

/*
  A stylised terminal, standing in for a photo on the "building things"
  chapter: the chapter is about finishing code under a deadline, and a session
  reads truer than a stock hackathon photo would.

  It is interactive. Each command is a button that "runs" it, printing its
  output a line at a time. The sessions name the real projects and decisions,
  but the output is drawn rather than captured, and the caption says so. The
  colours are fixed, not themed: a terminal is dark in either theme.
*/
const TONE = {
  muted: "text-white/60",
  ok: "text-[#7ee787]",
  info: "text-[#9ecbff]",
  plain: "text-white/90",
} as const;

export default function TerminalWindow() {
  const [sessionId, setSessionId] = useState(terminalSessions[0].id);
  // Lines printed so far. Starts complete, so the server render and the
  // no-JavaScript view show a finished session.
  const [printed, setPrinted] = useState(terminalSessions[0].lines.length);
  const timer = useRef(0);

  const session = terminalSessions.find((s) => s.id === sessionId) ?? terminalSessions[0];

  useEffect(() => () => window.clearInterval(timer.current), []);

  const run = (id: string) => {
    const next = terminalSessions.find((s) => s.id === id);
    if (!next) return;
    window.clearInterval(timer.current);
    setSessionId(id);

    if (prefersReducedMotion()) {
      setPrinted(next.lines.length);
      return;
    }
    setPrinted(0);
    let count = 0;
    timer.current = window.setInterval(() => {
      count += 1;
      setPrinted(count);
      if (count >= next.lines.length) window.clearInterval(timer.current);
    }, 130);
  };

  const done = printed >= session.lines.length;

  return (
    <figure className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#14161a] text-left shadow-2xl">
      <div className="flex items-center gap-2 border-b border-white/10 bg-[#1c1f26] px-4 py-3">
        <span aria-hidden className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span aria-hidden className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span aria-hidden className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-xs text-white/60">tantra@weekend — zsh</span>
      </div>

      <div
        role="group"
        aria-label="Run a command"
        className="flex flex-wrap gap-2 border-b border-white/10 px-4 py-3"
      >
        {terminalSessions.map((s) => {
          const current = s.id === session.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => run(s.id)}
              aria-pressed={current}
              className={`min-h-7 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors duration-[var(--dur-micro)] ${
                current
                  ? "border-white/40 bg-white/10 text-white"
                  : "border-white/15 text-white/75 hover:border-white/40 hover:text-white"
              }`}
            >
              {s.command}
            </button>
          );
        })}
      </div>

      <div
        aria-live="polite"
        className="min-h-[13rem] p-5 font-mono text-[13px] leading-relaxed sm:text-sm"
      >
        <div className={TONE.plain}>
          <span className={TONE.ok}>$</span> {session.command}
        </div>
        {session.lines.slice(0, printed).map((line, i) => (
          <div key={`${session.id}-${i}`} className={TONE[line.tone ?? "plain"]}>
            {line.text}
          </div>
        ))}
        {done ? (
          <div className={TONE.plain}>
            <span className={TONE.ok}>$</span>{" "}
            <span aria-hidden className="caret inline-block h-4 w-2 bg-white/70 align-middle" />
          </div>
        ) : null}
      </div>

      <figcaption className="border-t border-white/10 px-4 py-2.5 font-mono text-[11px] text-white/60">
        Illustrative session, not captured output. Pick a command to run it.
      </figcaption>
    </figure>
  );
}
