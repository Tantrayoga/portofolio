"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Magnetic from "./motion/magnetic";
import Ph from "./ui/ph";
import { SearchIcon } from "./ui/icons";
import { copyText } from "@/lib/toast";
import {
  experience,
  featuredProjects,
  flagshipProjects,
  leadership,
  links,
  person,
  projectBySlug,
} from "@/lib/content";

/*
  A scripted concierge, not a language model.

  Each route has weighted regex signals; the highest total wins, so in "what's
  your backend stack" the word "backend" (weight 4) beats the generic "stack"
  (weight 2). Every answer is assembled from lib/content.ts, which means it can
  be specific and cannot hallucinate: there is nothing here that is not in the
  data. A real model was rejected for the home screen because a wrong answer
  about someone's own résumé is worse than no answer, and this costs no
  network round-trip. It says plainly that it is scripted when asked.
*/

type Action =
  | { kind: "route"; label: string; href: string }
  | { kind: "external"; label: string; href: string }
  | { kind: "copy"; label: string; value: string; confirmation: string };

type Message = { id: number; role: "bot" | "user"; text: string; actions?: Action[] };
type Reply = { text: string; actions?: Action[] };
type Route = { signals: { re: RegExp; weight: number }[]; reply: () => Reply };

/* Under 250ms, ease-out: quick enough to feel like a reply, not a reveal. */
const BUBBLE = { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const };

const SECTIONS: Action[] = [
  { kind: "route", label: "Projects", href: "/projects" },
  { kind: "route", label: "Skills", href: "/skills" },
];

const QUICK_PROMPTS = [
  "Tell me about Ask Toronto",
  "How fast is ChronosML?",
  "What's your backend stack?",
  "How can I contact you?",
];

const TECH =
  /\b(python|java\b|c\+\+|javascript|sql|flask|fastapi|linux|pandas|numpy|scikit|sklearn|pytorch|networkx|plotly|tableau|streamlit|mysql|firebase|gcp|git|github|latex|rest)\b/i;

const askToronto = projectBySlug("ask-toronto");
const chronos = projectBySlug("chronosml");
const bri = experience[0];

const ROUTES: Route[] = [
  {
    signals: [
      {
        re: /ask toronto|text.?to.?sql|quantiz|llama|lora|qwen|abstain|abstention|calibrat|open data|fine.?tun/i,
        weight: 8,
      },
    ],
    reply: () => ({
      text: `${askToronto?.title}: ${askToronto?.description} Fine-tuning took execution accuracy from 23% to 59% and abstention AUROC from 0.61 to 0.91; 8-bit turned out to be free, and 4-bit's cost depended on the training seed.`,
      actions: [{ kind: "route", label: "Open the Ask Toronto case study", href: "/projects/ask-toronto" }],
    }),
  },
  {
    signals: [
      {
        re: /chronos|order book|matching engine|latency|nanosecond|low.?latency|lock.?free|simd|neon|hft|trading|quant|fintech|market/i,
        weight: 5,
      },
    ],
    reply: () => ({
      text: `${chronos?.title}: ${chronos?.description} The case study steps through the hot path stage by stage.`,
      actions: [{ kind: "route", label: "Open the ChronosML case study", href: "/projects/chronosml" }],
    }),
  },
  {
    signals: [
      { re: /backend|infrastructure|distributed|production|systems?\b/i, weight: 4 },
      { re: /django|celery|redis|postgres|docker|\bbri\b|bank/i, weight: 4 },
    ],
    reply: () => ({
      text: `Django, PostgreSQL, Celery, Redis and Docker. As a ${bri.role} at ${bri.org} (${bri.location}, ${bri.period}) I extended the office's existing self-hosted Django platform with new modules, ran the heavy jobs asynchronously on Celery and Redis, and built a reconciliation pipeline where Python and SQL compute every figure before an AI model summarises anything.`,
      actions: [
        { kind: "route", label: "See it on the skill graph", href: "/skills" },
        { kind: "route", label: "Experience", href: "/projects#bri" },
      ],
    }),
  },
  {
    signals: [
      { re: TECH, weight: 3 },
      { re: /skill|tech|stack|language|tool|framework|know|use\b|good at/i, weight: 2 },
    ],
    reply: () => ({
      text: "Python, C++ and Java on the language side; Django, FastAPI, Celery, Redis and Docker for backends; PyTorch, scikit-learn and Pandas for the ML half. Rather than list them at you, there's a graph where every skill is wired to the work that actually used it. Skills with nothing behind them say so.",
      actions: [{ kind: "route", label: "Open the skill graph", href: "/skills" }],
    }),
  },
  {
    signals: [
      { re: /project|portfolio|shipped|dashboard|case stud/i, weight: 3 },
      { re: /work|built|build|made|show/i, weight: 1 },
    ],
    reply: () => ({
      text: `Start with ${[...flagshipProjects, ...featuredProjects].map((p) => p.title).join(", ")}. Each case study leads with the decision that mattered and what was rejected for it.`,
      actions: [{ kind: "route", label: "See the projects", href: "/projects" }],
    }),
  },
  {
    signals: [{ re: /scholarship|beasiswa|\bbim\b|pradita|full.?ride/i, weight: 4 }],
    reply: () => ({
      text: "Two, both full-ride. First the Yayasan Ardhya Garini scholarship to SMA Pradita Dirgantara, a boarding high school (about a 4% acceptance rate out of roughly 4,000 applicants). Then Beasiswa Indonesia Maju, the Indonesian government's nationally competitive scholarship to study abroad, which is how I got to Toronto.",
    }),
  },
  {
    signals: [{ re: /permikato|president|leader|club|association|community/i, weight: 4 }],
    reply: () => ({
      text: `I'm ${leadership.role} of ${leadership.org} (${leadership.fullName}) for the ${leadership.term} term. ${leadership.summary}`,
      actions: [
        { kind: "external", label: leadership.link.label, href: leadership.link.href },
      ],
    }),
  },
  {
    signals: [
      {
        re: /about|background|story|study|school|university|toronto|indonesia|temanggung|who are you|yourself/i,
        weight: 3,
      },
      { re: /who|where|why/i, weight: 1 },
    ],
    reply: () => ({
      text: `Short version: Temanggung, a small town in Central Java, to the ${person.education.school} on a full-ride government scholarship. ${person.education.year}, ${person.education.program.toLowerCase()}, ${person.education.minor.toLowerCase()}.`,
      actions: [{ kind: "route", label: "See what I build", href: "/projects" }],
    }),
  },
  {
    signals: [{ re: /resume|résumé|\bcv\b/i, weight: 5 }],
    reply: () =>
      !links.resume
        ? {
            text: "The résumé PDF isn't linked here yet. Email me and I'll send it straight over.",
            actions: [
              { kind: "copy", label: "Copy email", value: links.email, confirmation: "Email copied" },
            ],
          }
        : {
            text: "Here's the PDF.",
            actions: [{ kind: "external", label: "Open résumé", href: links.resume }],
          },
  },
  {
    signals: [{ re: /contact|email|hire|hiring|reach|available|availability|job|recruit|intern/i, weight: 3 }],
    reply: () => ({
      text: `I'm looking for internships in ${person.availability.roles.slice(0, 3).join(", ").toLowerCase()}, plus data science and quantitative fintech. Email is the surest way to reach me, and I reply quickly.`,
      actions: [
        { kind: "copy", label: "Copy email", value: links.email, confirmation: "Email copied" },
        { kind: "external", label: "Email me", href: `mailto:${links.email}` },
        { kind: "external", label: "LinkedIn", href: links.linkedin },
      ],
    }),
  },
  {
    signals: [{ re: /repo|source code|open source/i, weight: 3 }],
    reply: () => ({
      text: "Everything public is on GitHub. Each case study also links straight to its own repository where there is one.",
      actions: [{ kind: "external", label: "github.com/Tantrayoga", href: links.github }],
    }),
  },
  {
    signals: [{ re: /\bc?gpa\b|grades?\b|transcript|marks/i, weight: 6 }],
    reply: () => ({
      text: "That's one for a transcript rather than a website. Happy to share it directly if you email me.",
      actions: [{ kind: "copy", label: "Copy email", value: links.email, confirmation: "Email copied" }],
    }),
  },
  {
    signals: [{ re: /are you (a )?(bot|ai|real|human)|chatgpt|llm|gpt|claude|language model/i, weight: 7 }],
    reply: () => ({
      text: "Scripted, not intelligent: a set of weighted keyword rules that answer from the same data file the rest of this site is built from. It can't make anything up, and it can't answer much beyond Ariel. The real one is considerably more responsive.",
      actions: [{ kind: "external", label: "Email the real one", href: `mailto:${links.email}` }],
    }),
  },
  {
    signals: [{ re: /\b(hi|hey|hello|yo|sup|halo|hai)\b/i, weight: 2 }],
    reply: () => ({ text: "Hey. What are you here to find out?", actions: SECTIONS }),
  },
];

function answer(input: string): Reply {
  let best: Route | null = null;
  let bestScore = 0;
  for (const route of ROUTES) {
    const score = route.signals.reduce((sum, s) => sum + (s.re.test(input) ? s.weight : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = route;
    }
  }
  if (best) return best.reply();
  return {
    text: "That one's past my script. I only know Ariel, not the wider world. Any of these I can answer properly:",
    actions: SECTIONS,
  };
}

/** Where the text caret is on screen, so the avatar can look at it. */
let measure: HTMLCanvasElement | null = null;
function caretPoint(input: HTMLInputElement) {
  const rect = input.getBoundingClientRect();
  const style = getComputedStyle(input);
  measure ??= document.createElement("canvas");
  const ctx = measure.getContext("2d");
  let width = 0;
  if (ctx) {
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const upTo = input.selectionStart ?? input.value.length;
    width = ctx.measureText(input.value.slice(0, upTo)).width;
  }
  const x = Math.min(rect.right - 8, rect.left + parseFloat(style.paddingLeft || "0") + width - input.scrollLeft);
  return { x, y: rect.top + rect.height / 2 };
}

function look(point: { x: number; y: number } | null) {
  window.dispatchEvent(new CustomEvent("avatar:look", { detail: point }));
}

const chip =
  "min-h-8 rounded-full border border-rule bg-card px-3.5 py-1.5 text-left text-sm transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent";

export default function HomeChat({
  onHoverChange,
  onTypingChange,
}: {
  onHoverChange: (hovering: boolean) => void;
  /** True while there is text in the focused input. */
  onTypingChange: (typing: boolean) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "bot",
      text: "Hey — I'm Ariel. Well, a small scripted version of him. Ask me something and I'll point you somewhere useful.",
      actions: SECTIONS,
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const replyTimer = useRef(0);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => () => window.clearTimeout(replyTimer.current), []);

  const send = (text: string) => {
    const value = text.trim();
    if (!value) return;
    setOpen(true);
    setInput("");
    onTypingChange(false);
    look(null);
    const id = nextId.current;
    nextId.current += 2;
    setMessages((m) => [...m, { id, role: "user", text: value }]);
    setTyping(true);
    replyTimer.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { id: id + 1, role: "bot", ...answer(value) }]);
    }, 420);
  };

  const act = (action: Action) => {
    if (action.kind === "route") router.push(action.href);
    else if (action.kind === "copy") void copyText(action.value, action.confirmation);
    else if (action.href.startsWith("mailto:")) window.location.assign(action.href);
    else window.open(action.href, "_blank", "noopener,noreferrer");
  };

  /* While there is text in the box the avatar listens: brows in, eyes on the caret. */
  const track = (el: HTMLInputElement) => {
    const active = el.value.length > 0;
    onTypingChange(active);
    look(active ? caretPoint(el) : null);
  };

  return (
    <div
      className="flex w-full max-w-xl flex-col gap-3"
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
            tabIndex={0}
            data-lenis-prevent
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: BUBBLE }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="flex max-h-[46vh] flex-col gap-3.5 overflow-y-auto overscroll-contain rounded-2xl border border-rule bg-card p-4 text-left sm:p-5 lg:max-h-[max(8rem,calc(100dvh-43rem))]"
          >
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: BUBBLE }}
                className={m.role === "user" ? "flex justify-end" : "flex flex-col gap-2.5"}
              >
                <p
                  className={
                    m.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-sm bg-accent px-3.5 py-2 text-[0.9375rem] text-on-accent"
                      : "max-w-[94%] text-[0.9375rem] leading-relaxed"
                  }
                >
                  <Ph text={m.text} />
                </p>
                {m.actions ? (
                  <div className="flex flex-wrap gap-2">
                    {m.actions.map((a, i) => (
                      <motion.button
                        key={a.label}
                        type="button"
                        onClick={() => act(a)}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: { ...BUBBLE, delay: 0.08 + i * 0.05 },
                        }}
                        className={chip}
                      >
                        {a.label}
                        {a.kind === "external" ? <span aria-hidden> ↗</span> : null}
                      </motion.button>
                    ))}
                  </div>
                ) : null}
              </motion.div>
            ))}

            {typing ? (
              <p className="flex items-center gap-1.5" role="status" aria-label="Typing">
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
        className="flex items-center gap-3 rounded-full border border-rule bg-card py-2 pl-5 pr-2 shadow-[0_1px_2px_rgba(16,20,28,0.04)] transition-colors duration-[var(--dur-micro)] focus-within:border-accent hover:border-accent"
      >
        <SearchIcon className="h-[18px] w-[18px] shrink-0 text-graphite" />
        <input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            track(e.target);
          }}
          onKeyUp={(e) => track(e.currentTarget)}
          onClick={(e) => track(e.currentTarget)}
          onFocus={(e) => {
            onHoverChange(true);
            track(e.currentTarget);
          }}
          onBlur={() => {
            onHoverChange(false);
            onTypingChange(false);
            look(null);
          }}
          placeholder="Ask about projects, stack, background…"
          aria-label="Ask the scripted concierge a question"
          autoComplete="off"
          className="h-9 w-full min-w-0 bg-transparent text-[0.9375rem] outline-none placeholder:text-graphite"
        />
        <Magnetic strength={4} radius={50}>
          <button
            type="submit"
            aria-label="Send"
            className="h-9 shrink-0 rounded-full bg-accent px-4 text-sm font-medium text-on-accent transition-opacity duration-[var(--dur-micro)] hover:opacity-90"
          >
            Ask
          </button>
        </Magnetic>
      </form>

      {!open ? (
        <ul className="flex flex-wrap gap-2" aria-label="Suggested questions">
          {QUICK_PROMPTS.map((q) => (
            <li key={q}>
              <button type="button" onClick={() => send(q)} className={`${chip} text-graphite`}>
                {q}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="t-meta">
          Scripted, not an AI: weighted keyword rules over this site&apos;s own data.
        </p>
      )}
    </div>
  );
}
