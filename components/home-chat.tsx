"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Magnetic from "./motion/magnetic";
import { DUR, STAGGER } from "@/lib/motion";
import { links } from "@/lib/content";

type Action = { label: string; href: string; external?: boolean };
type Message = { id: number; role: "bot" | "user"; text: string; actions?: Action[] };

const easeEnter = [0.16, 1, 0.3, 1] as const;

const GREETING: Message = {
  id: 0,
  role: "bot",
  text: "Hey — I'm Ariel. Well, a small scripted version of him. Ask me something and I'll point you somewhere useful.",
  actions: [
    { label: "Projects", href: "/projects" },
    { label: "Skills", href: "/skills" },
    { label: "About me", href: "/about" },
  ],
};

/*
  A scripted concierge, not a language model. It matches keywords and answers
  from real content, so it can be specific and never invents anything — and it
  says as much rather than pretending otherwise.

  Matching is weighted rather than first-wins: "what can you build with docker"
  contains both "build" and "docker", and the named technology should decide.
*/
type Route = { signals: { re: RegExp; weight: number }[]; reply: () => Message };

const TECH =
  /\b(docker|compose|python|java\b|c\+\+|javascript|sql|django|flask|redis|celery|linux|pandas|numpy|scikit|sklearn|pytorch|networkx|plotly|tableau|streamlit|postgres|postgresql|mysql|firebase|gcp|git|github|latex|rest)\b/i;

const bot = (text: string, actions?: Action[]): Message => ({
  id: Date.now(),
  role: "bot",
  text,
  actions,
});

const ROUTES: Route[] = [
  {
    signals: [
      { re: TECH, weight: 3 },
      { re: /skill|tech|stack|language|tool|framework|know|use\b|good at/i, weight: 2 },
    ],
    reply: () =>
      bot(
        "Python and Java are where I'm most fluent, with Django, Flask and Docker behind them, and Pandas, Scikit-learn and PyTorch for the data half. Rather than list them at you — there's a map where every skill is wired to the projects that actually used it. The ones with no project behind them are honest about that.",
        [{ label: "Open the skill map", href: "/skills" }],
      ),
  },
  {
    signals: [
      { re: /project|portfolio|shipped|dashboard/i, weight: 3 },
      { re: /work|built|build|made|show/i, weight: 1 },
    ],
    reply: () =>
      bot(
        "Three I'd stand behind: a global trade dashboard that models 100+ countries as a weighted graph, shelter occupancy forecasting from a datathon where we threw out RMSE as the metric, and a travel planner built entirely in Java because the spec said so.",
        [{ label: "See the projects", href: "/projects" }],
      ),
  },
  {
    signals: [
      {
        re: /about|background|story|study|school|university|toronto|indonesia|scholarship|who are you|yourself/i,
        weight: 3,
      },
      { re: /who|where|why/i, weight: 1 },
    ],
    reply: () =>
      bot(
        "Short version: Temanggung, a small town in Central Java, to the University of Toronto on a full-ride government scholarship. Third year, double specialist in CS and Data Science, minor in Economics. The long version is six chapters and worth the scroll.",
        [{ label: "Read the whole story", href: "/about" }],
      ),
  },
  {
    signals: [
      { re: /contact|email|hire|intern|reach|resume|cv|available|job|recruit/i, weight: 3 },
    ],
    reply: () =>
      bot(
        "Open to SWE and data internships, and genuinely quick to reply. Email is the surest way to reach me.",
        [
          { label: links.email, href: `mailto:${links.email}`, external: true },
          { label: "LinkedIn", href: links.linkedin, external: true },
        ],
      ),
  },
  {
    signals: [{ re: /repo|source code|open source/i, weight: 3 }],
    reply: () =>
      bot("Everything public lives on GitHub — trade graphs, hackathon builds, and this site.", [
        { label: "github.com/Tantrayoga", href: links.github, external: true },
      ]),
  },
  {
    signals: [{ re: /teach|tutor|olympiad|osn|student|mentor|permikato/i, weight: 3 }],
    reply: () =>
      bot(
        "Teaching is the part I'd defend hardest. I've coached for Indonesia's national Informatics Olympiad, tutored around twenty junior high students, and run computational-thinking seminars for roughly four hundred more. If a thirteen-year-old can't follow your explanation, the problem is usually the explanation.",
        [{ label: "More on that", href: "/about" }],
      ),
  },
  {
    signals: [{ re: /are you (a )?(bot|ai|real|human)|chatgpt|llm|gpt|claude/i, weight: 4 }],
    reply: () =>
      bot(
        "Scripted, not intelligent — a few dozen keywords and some hand-written answers. I'd rather be upfront than have you think you're talking to a model. Ariel himself is considerably more responsive.",
        [{ label: "Email the real one", href: `mailto:${links.email}`, external: true }],
      ),
  },
  {
    signals: [{ re: /\b(hi|hey|hello|yo|sup|halo|hai)\b/i, weight: 2 }],
    reply: () =>
      bot("Hey. What are you here to find out?", [
        { label: "Projects", href: "/projects" },
        { label: "Skills", href: "/skills" },
        { label: "About me", href: "/about" },
      ]),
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

  return bot(
    "That one's past my script — I only know Ariel, not the wider world. Any of these I can answer properly:",
    [
      { label: "Projects", href: "/projects" },
      { label: "Skills", href: "/skills" },
      { label: "About me", href: "/about" },
    ],
  );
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
    }, 640);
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
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Conversation"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0, transition: { duration: DUR.base, ease: easeEnter } }}
            exit={{ opacity: 0, y: -8, transition: { duration: DUR.micro } }}
            className="flex max-h-[34vh] flex-col gap-3.5 overflow-y-auto rounded-2xl border border-rule bg-card p-4 text-left sm:p-5"
          >
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: DUR.base, ease: easeEnter },
                }}
                className={m.role === "user" ? "flex justify-end" : "flex flex-col gap-2.5"}
              >
                <p
                  className={
                    m.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-sm bg-accent px-3.5 py-2 text-[0.9375rem] text-white"
                      : "max-w-[94%] text-[0.9375rem] leading-relaxed"
                  }
                >
                  {m.text}
                </p>
                {m.actions ? (
                  <div className="flex flex-wrap gap-2">
                    {m.actions.map((a, i) => (
                      <motion.button
                        key={a.label}
                        onClick={() => go(a)}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: DUR.base,
                            ease: easeEnter,
                            delay: 0.12 + i * STAGGER.group,
                          },
                        }}
                        className="rounded-full border border-rule px-3.5 py-1.5 text-sm transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent"
                      >
                        {a.label}
                      </motion.button>
                    ))}
                  </div>
                ) : null}
              </motion.div>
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
          </motion.div>
        ) : null}
      </AnimatePresence>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-3 rounded-full border border-rule bg-card px-5 py-3.5 shadow-[0_1px_2px_rgba(16,20,28,0.04)] transition-colors duration-[var(--dur-micro)] focus-within:border-accent hover:border-accent/60"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px] shrink-0 text-graphite"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.4-3.4" />
        </svg>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => onHoverChange(true)}
          onBlur={() => onHoverChange(false)}
          placeholder="Ask me anything…"
          aria-label="Ask me anything"
          className="w-full bg-transparent text-[0.9375rem] outline-none placeholder:text-graphite/70"
        />
        <Magnetic strength={4} radius={50}>
          <button
            type="submit"
            aria-label="Send"
            className="shrink-0 rounded-full bg-accent px-3.5 py-1.5 text-sm text-white transition-opacity duration-[var(--dur-micro)] hover:opacity-90 disabled:opacity-35"
            disabled={!input.trim()}
          >
            Ask
          </button>
        </Magnetic>
      </form>

      {!open ? (
        <div className="flex flex-wrap justify-center gap-2">
          {["Show me your projects", "What are you good at?", "Who are you?"].map((q, i) => (
            <motion.button
              key={q}
              onClick={() => send(q)}
              initial={{ opacity: 0, y: 8 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: DUR.base, ease: easeEnter, delay: 0.35 + i * STAGGER.group },
              }}
              className="rounded-full border border-rule bg-card px-3.5 py-1.5 text-sm text-graphite transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent"
            >
              {q}
            </motion.button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
