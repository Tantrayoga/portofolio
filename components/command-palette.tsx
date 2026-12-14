"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { links, projects } from "@/lib/content";
import { toggleReducedMotion, toggleTheme, useReducedMotionPref, useTheme } from "@/lib/prefs";
import { copyText, toast } from "@/lib/toast";
import { SearchIcon } from "./ui/icons";

/*
  Command palette (⌘K / Ctrl+K).

  Built as an ARIA combobox that owns a listbox: focus never leaves the text
  input, and the highlighted option is conveyed with `aria-activedescendant`.
  That was chosen over moving real focus through a list of buttons because it
  keeps typing and arrowing on one element, which is what both keyboard users
  and screen readers expect from a search box. It is hand-rolled rather than a
  dependency: the whole behaviour is one input, one filtered array and a key
  handler, and a library would add more bytes than this file has lines.
*/

type Group = "Navigate" | "Case studies" | "Actions" | "Preferences";

type Command = {
  id: string;
  group: Group;
  label: string;
  hint?: string;
  /** Extra words that should match but are not shown. */
  keywords?: string;
  run: () => void;
};

const GROUP_ORDER: Group[] = ["Navigate", "Case studies", "Actions", "Preferences"];

function matches(command: Command, query: string) {
  const haystack = `${command.label} ${command.hint ?? ""} ${command.keywords ?? ""}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const dark = useTheme() === "dark";
  const reduced = useReducedMotionPref();

  const show = useCallback(() => {
    restoreRef.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setActive(0);
    setOpen(true);
  }, []);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    // Hand focus back to whatever opened the palette, once it has unmounted.
    if (restoreFocus) requestAnimationFrame(() => restoreRef.current?.focus());
  }, []);

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => router.push(href);
    const external = (href: string) => () => window.open(href, "_blank", "noopener,noreferrer");

    return [
      { id: "nav-home", group: "Navigate", label: "Home", hint: "/", keywords: "start avatar chat", run: go("/") },
      {
        id: "nav-projects",
        group: "Navigate",
        label: "Projects",
        hint: "/projects",
        keywords: "work case studies experience",
        run: go("/projects"),
      },
      {
        id: "nav-skills",
        group: "Navigate",
        label: "Skills graph",
        hint: "/skills",
        keywords: "stack technologies matrix table",
        run: go("/skills"),
      },
      ...projects.map<Command>((project) => ({
        id: `case-${project.slug}`,
        group: "Case studies",
        label: project.title,
        hint: `/projects/${project.slug}`,
        keywords: `${project.tagline} ${project.tech.join(" ")}`,
        run: go(`/projects/${project.slug}`),
      })),
      ...(links.resume
        ? [
            {
              id: "act-resume",
              group: "Actions",
              label: "Open résumé (PDF)",
              keywords: "resume cv download",
              run: external(links.resume),
            } satisfies Command,
          ]
        : []),
      {
        id: "act-copy-email",
        group: "Actions",
        label: "Copy email address",
        hint: links.email,
        keywords: "contact mail reach hire",
        run: () => void copyText(links.email, "Email copied"),
      },
      {
        id: "act-github",
        group: "Actions",
        label: "Open GitHub",
        hint: links.github.replace("https://", ""),
        keywords: "code repositories source",
        run: external(links.github),
      },
      {
        id: "act-linkedin",
        group: "Actions",
        label: "Open LinkedIn",
        hint: links.linkedin.replace("https://", ""),
        keywords: "profile contact",
        run: external(links.linkedin),
      },
      {
        id: "pref-theme",
        group: "Preferences",
        label: dark ? "Switch to light theme" : "Switch to dark theme",
        keywords: "toggle dark light mode appearance colour color",
        run: () => toast(toggleTheme() === "dark" ? "Dark theme on" : "Light theme on"),
      },
      {
        id: "pref-motion",
        group: "Preferences",
        label: reduced ? "Turn reduced motion off" : "Turn reduced motion on",
        keywords: "toggle animation accessibility a11y",
        run: () => toast(toggleReducedMotion() ? "Reduced motion on" : "Reduced motion off"),
      },
    ];
  }, [router, dark, reduced]);

  const results = useMemo(() => {
    const filtered = commands.filter((command) => matches(command, query));
    // Keep the visual grouping and the arrow-key order identical.
    return GROUP_ORDER.flatMap((group) => filtered.filter((c) => c.group === group));
  }, [commands, query]);

  const activeIndex = Math.min(active, Math.max(0, results.length - 1));
  const activeCommand = results[activeIndex];

  // Global shortcut and the header's "Search ⌘K" button.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (open) close();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("palette:open", show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("palette:open", show);
    };
  }, [open, show, close]);

  // Keep the highlighted option in view while arrowing through a long list.
  useEffect(() => {
    if (!open || !activeCommand) return;
    document.getElementById(`palette-${activeCommand.id}`)?.scrollIntoView({ block: "nearest" });
  }, [open, activeCommand]);

  const run = (command: Command | undefined) => {
    if (!command) return;
    // Navigation moves focus to the new page, so only restore it otherwise.
    close(command.group !== "Navigate" && command.group !== "Case studies");
    command.run();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive(results.length ? (activeIndex + 1) % results.length : 0);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive(results.length ? (activeIndex - 1 + results.length) % results.length : 0);
        break;
      case "Home":
        if (results.length) {
          event.preventDefault();
          setActive(0);
        }
        break;
      case "End":
        if (results.length) {
          event.preventDefault();
          setActive(results.length - 1);
        }
        break;
      case "Enter":
        event.preventDefault();
        run(activeCommand);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab": {
        // Focus trap: the input and the close button are the only stops.
        event.preventDefault();
        const onInput = document.activeElement === inputRef.current;
        (onInput ? closeRef.current : inputRef.current)?.focus();
        break;
      }
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
          data-lenis-prevent
        >
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-black/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => close()}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onKeyDown={onKeyDown}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-rule bg-card shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-rule px-4">
              <SearchIcon className="h-4 w-4 shrink-0 text-graphite" />
              <input
                ref={inputRef}
                autoFocus
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-listbox"
                aria-autocomplete="list"
                aria-activedescendant={activeCommand ? `palette-${activeCommand.id}` : undefined}
                aria-label="Search pages, case studies and actions"
                placeholder="Search pages, case studies and actions…"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                className="h-14 w-full bg-transparent text-[0.9375rem] text-ink outline-none placeholder:text-graphite"
              />
              <button
                ref={closeRef}
                type="button"
                onClick={() => close()}
                aria-label="Close command palette"
                className="t-num shrink-0 rounded-md border border-rule px-2 py-1 text-[0.6875rem] text-graphite transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent"
              >
                Esc
              </button>
            </div>

            <div
              id="palette-listbox"
              role="listbox"
              aria-label="Commands"
              className="max-h-[50vh] overflow-y-auto overscroll-contain p-2"
            >
              {results.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-graphite">
                  Nothing matches “{query}”.
                </p>
              ) : (
                GROUP_ORDER.map((group) => {
                  const items = results.filter((c) => c.group === group);
                  if (!items.length) return null;
                  const headingId = `palette-group-${group.replace(/\s/g, "-").toLowerCase()}`;
                  return (
                    <div key={group} role="group" aria-labelledby={headingId}>
                      <div id={headingId} className="t-eyebrow px-3 pb-1.5 pt-3">
                        {group}
                      </div>
                      {items.map((command) => {
                        const selected = command.id === activeCommand?.id;
                        return (
                          <div
                            key={command.id}
                            id={`palette-${command.id}`}
                            role="option"
                            aria-selected={selected}
                            onClick={() => run(command)}
                            onPointerMove={() => {
                              const index = results.indexOf(command);
                              if (index !== activeIndex) setActive(index);
                            }}
                            className={`flex min-h-10 cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2 text-sm ${
                              selected ? "bg-accent-tint text-ink" : "text-ink"
                            }`}
                          >
                            <span className="flex items-center gap-2.5">
                              <span
                                aria-hidden
                                className={`h-1.5 w-1.5 rounded-full ${selected ? "bg-accent" : "bg-rule"}`}
                              />
                              {command.label}
                            </span>
                            {command.hint ? (
                              <span className="t-meta hidden truncate sm:inline">{command.hint}</span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            <div className="t-meta flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-rule px-4 py-2.5">
              <span>↑↓ to move</span>
              <span>↵ to run</span>
              <span>esc to close</span>
              <span className="ml-auto" aria-live="polite">
                {results.length} result{results.length === 1 ? "" : "s"}
              </span>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
