"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { links } from "@/lib/content";

type Action = { label: string; href: string; external?: boolean };
type Message = { id: number; role: "bot" | "user"; text: string; actions?: Action[] };

const GREETING: Message = {
  id: 0,
  role: "bot",
  text: "Hey — I'm Ariel. Ask me something, or pick one of these:",
  actions: [
    { label: "Projects", href: "/projects" },
    { label: "Skills", href: "/skills" },
    { label: "About me", href: "/about" },
  ],
};

/*
  A scripted concierge, not a language model. It matches keywords and answers
  with real content plus a route — so it's genuinely useful and never invents
  anything. The shape leaves room to swap in a real model later.

  Matching is weighted rather than first-wins: "what can you build with docker"
  contains both "build" and "docker", and the named technology should decide.
*/
type Route = { signals: { re: RegExp; weight: number }[]; reply: () => Message };

const TECH =
  /\b(docker|compose|python|java\b|c\+\+|javascript|sql|django|flask|redis|celery|linux|pandas|numpy|scikit|sklearn|pytorch|networkx|plotly|tableau|streamlit|postgres|postgresql|mysql|firebase|gcp|git|github|latex|rest)\b/i;

const ROUTES: Route[] = [
  {
    signals: [
      { re: TECH, weight: 3 },
      { re: /skill|tech|stack|language|tool|framework|know|use\b/i, weight: 2 },
    ],
    reply: () => ({
      id: Date.now(),
      role: "bot",
      text: "Python, Java, C/C++, JavaScript and SQL; Django, Flask, Docker and Redis on the backend; Pandas, Scikit-learn and PyTorch for data. There's an interactive map of it all that links each skill to the projects that used it.",
      actions: [{ label: "Open the skill map", href: "/skills" }],
    }),
  },
  {
    signals: [
      { re: /project|portfolio|shipped|dashboard/i, weight: 3 },
      { re: /work|built|build|made/i, weight: 1 },
    ],
    reply: () => ({
      id: Date.now(),
      role: "bot",
      text: "Three main ones: a global trade network dashboard that models 100+ countries as a weighted graph, shelter occupancy forecasting from the SDSS datathon, and a travel planner built entirely in Java.",
      actions: [{ label: "See the projects", href: "/projects" }],
    }),
  },
  {
    signals: [
      {
        re: /about|background|story|study|school|university|toronto|indonesia|scholarship|who are you|yourself/i,
        weight: 3,
      },
      { re: /who|where|why/i, weight: 1 },
    ],
    reply: () => ({
      id: Date.now(),
      role: "bot",
      text: "Third-year at the University of Toronto — double specialist in Computer Science and Data Science, minor in Economics. Originally from Temanggung in Central Java, studying in Toronto on a full-ride government scholarship.",
      actions: [{ label: "Read the whole story", href: "/about" }],
    }),
  },
  {
    signals: [
      {
        re: /contact|email|hire|intern|reach|resume|cv|available|job|recruit/i,
        weight: 3,
      },
    ],
    reply: () => ({
      id: Date.now(),
      role: "bot",
      text: "Open to SWE and data internships. Email is the fastest way to reach me.",
      actions: [
        { label: links.email, href: `mailto:${links.email}`, external: true },
        { label: "LinkedIn", href: links.linkedin, external: true },
      ],
    }),
  },
  {
    signals: [{ re: /repo|source code|open source/i, weight: 3 }],
    reply: () => ({
      id: Date.now(),
      role: "bot",
      text: "Everything public lives on GitHub.",
      actions: [
        { label: "github.com/Tantrayoga", href: links.github, external: true },
      ],
    }),
  },
];

function answer(input: string): Message {
  let best: Route | null = null;
  let bestScore = 0;
  for (const route of ROUTES) {
    const score = route.signals.reduce(
      (sum, s) => sum + (s.re.test(input) ? s.weight : 0),
      0,
    );
    if (score > bestScore) {
      bestScore = score;
      best = route;
    }
  }
  if (best) return best.reply();
  return {
    id: Date.now(),
    role: "bot",
    text: "I only know a few things about myself — but any of these I can answer properly:",
    actions: [
      { label: "Projects", href: "/projects" },
      { label: "Skills", href: "/skills" },
      { label: "About me", href: "/about" },
    ],
  };
}

export default function HomeChat({
  onHoverChange,
}: {
  onHoverChange: (hovering: boolean) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const send = (text: string) => {
    const value = text.trim();
    if (!value) return;
    setOpen(true);
    setInput("");
    setMessages((m) => [...m, { id: Date.now(), role: "user", text: value }]);
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, answer(value)]);
    }, 620);
  };

  const go = (action: Action) => {
    if (action.external) window.open(action.href, "_self");
    else router.push(action.href);
  };

  return (
    <div
      className="flex w-full max-w-xl flex-col gap-4"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      {open ? (
        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-label="Conversation"
          className="flex max-h-[34vh] flex-col gap-3 overflow-y-auto rounded-2xl border border-rule bg-card p-4 text-left sm:p-5"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={m.role === "user" ? "flex justify-end" : "flex flex-col gap-2.5"}
            >
              <p
                className={
                  m.role === "user"
                    ? "max-w-[85%] rounded-2xl rounded-br-sm bg-accent px-3.5 py-2 text-[0.9375rem] text-white"
                    : "max-w-[92%] text-[0.9375rem] leading-relaxed"
                }
              >
                {m.text}
              </p>
              {m.actions ? (
                <div className="flex flex-wrap gap-2">
                  {m.actions.map((a) => (
                    <button
                      key={a.label}
                      onClick={() => go(a)}
                      className="rounded-full border border-rule px-3.5 py-1.5 text-sm transition-colors duration-200 hover:border-accent hover:text-accent"
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ))}

          {typing ? (
            <p className="flex items-center gap-1.5" aria-label="Typing">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="dot h-1.5 w-1.5 rounded-full bg-graphite"
                  style={{ animationDelay: `${i * 140}ms` }}
                />
              ))}
            </p>
          ) : null}
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="group flex items-center gap-3 rounded-full border border-rule bg-card px-5 py-3.5 shadow-[0_1px_2px_rgba(16,20,28,0.04)] transition-colors duration-200 focus-within:border-accent hover:border-accent/60"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="h-4.5 w-4.5 shrink-0 text-graphite"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.4-3.4" />
        </svg>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => onHoverChange(true)}
          onBlur={() => onHoverChange(false)}
          placeholder="Ask me anything…"
          aria-label="Ask me anything"
          className="w-full bg-transparent text-[0.9375rem] outline-none placeholder:text-graphite/70"
        />
        <button
          type="submit"
          aria-label="Send"
          className="shrink-0 rounded-full bg-accent px-3.5 py-1.5 text-sm text-white transition-opacity duration-200 hover:opacity-90 disabled:opacity-35"
          disabled={!input.trim()}
        >
          Ask
        </button>
      </form>

      {!open ? (
        <div className="flex flex-wrap justify-center gap-2">
          {["Show me your projects", "What are your skills?", "Tell me about you"].map(
            (q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="rounded-full border border-rule bg-card px-3.5 py-1.5 text-sm text-graphite transition-colors duration-200 hover:border-accent hover:text-accent"
              >
                {q}
              </button>
            ),
          )}
        </div>
      ) : null}
    </div>
  );
}
