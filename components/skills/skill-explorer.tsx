"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Frame from "../ui/frame";
import SkillMatrix from "./skill-matrix";
import { GRAPH_HEIGHT } from "./constants";
import { useReducedMotionPref } from "@/lib/prefs";
import { useMediaQuery } from "@/lib/use-media";

/*
  Picks between the force graph and the matrix.

  The default is automatic: the graph on a screen 768px or wider with motion
  on, the matrix otherwise. The button overrides that either way. d3-force and
  the graph are a separate chunk that is only requested when the graph is
  actually going to be shown, so a phone never downloads the simulation.

  Before hydration the choice is made in CSS (`data-view="auto"`), with the
  graph's box already reserved, so nothing shifts when JavaScript takes over.
*/
function GraphSkeleton() {
  return (
    <Frame aria-hidden>
      <div className="h-[3.25rem] border-b border-rule" />
      <div className="flex items-center justify-center" style={{ height: GRAPH_HEIGHT }}>
        <p className="t-meta">Loading the graph…</p>
      </div>
    </Frame>
  );
}

const SkillGraph = dynamic(() => import("../skill-graph"), {
  ssr: false,
  loading: () => <GraphSkeleton />,
});

const subscribeNever = () => () => {};

export default function SkillExplorer() {
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const wide = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotionPref();
  const [choice, setChoice] = useState<"auto" | "graph" | "matrix">("auto");

  const showGraph = choice === "graph" || (choice === "auto" && wide && !reduced);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="t-meta max-w-[60ch]">
          {showGraph
            ? "Select a skill or a project to see what it connects to."
            : "Every skill, and where it was applied."}
        </p>
        <button
          type="button"
          onClick={() => setChoice(showGraph ? "matrix" : "graph")}
          className="js-only inline-flex min-h-9 items-center rounded-full border border-rule bg-card px-4 text-sm text-ink transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent"
        >
          {showGraph ? "Switch to Matrix / Table View" : "Switch to Graph View"}
        </button>
      </div>

      <div data-view={hydrated ? (showGraph ? "graph" : "matrix") : "auto"}>
        <div className="skills-pane-graph js-only">
          {hydrated && showGraph ? <SkillGraph /> : <GraphSkeleton />}
        </div>
        <div className="skills-pane-matrix no-js-show">
          <SkillMatrix />
        </div>
      </div>
    </div>
  );
}
