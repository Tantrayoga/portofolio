"use client";

import { useEffect, useId, useMemo, useState } from "react";
import ArchitectureDiagram from "./architecture-diagram";
import Frame from "../ui/frame";
import Ph from "../ui/ph";
import type { ArchDiagram } from "@/lib/schema";

/*
  Step-through architecture visualiser.

  One component draws every diagram in lib/architecture.ts: Ask Toronto,
  ChronosML, the trade pipeline and the generalised BRI platform. The
  drawing is inline SVG generated from data, not an exported image, so each
  node is a real focusable control, the active path can be computed from the
  graph, and the whole thing costs a few kilobytes and themes itself. A
  diagramming library (or Mermaid) was rejected: it would be the largest
  dependency on the page for a graph of six boxes, and would not give per-node
  keyboard access.

  Selecting a node lights everything upstream and downstream of it, found by
  walking the edges, and animates packets along those edges. Autoplay advances
  on a timer and stops the moment the reader takes over.
*/

const AUTOPLAY_MS = 3200;

function reach(diagram: ArchDiagram, start: string, direction: "up" | "down") {
  const seen = new Set<string>();
  const queue = [start];
  while (queue.length) {
    const id = queue.shift()!;
    for (const edge of diagram.edges) {
      const next = direction === "down" ? (edge.from === id ? edge.to : null) : edge.to === id ? edge.from : null;
      if (next && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen;
}

const button =
  "inline-flex min-h-9 items-center gap-2 rounded-full border border-rule bg-card px-3.5 text-sm text-ink transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-rule disabled:hover:text-ink";

export default function ArchitectureStepper({ diagram }: { diagram: ArchDiagram }) {
  const uid = useId().replace(/:/g, "");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const count = diagram.nodes.length;
  const node = diagram.nodes[index];

  const { pathNodes, pathEdges } = useMemo(() => {
    const up = reach(diagram, node.id, "up");
    const down = reach(diagram, node.id, "down");
    const nodes = new Set<string>([...up, ...down]);
    const upstream = new Set([...up, node.id]);
    const downstream = new Set([...down, node.id]);
    const edges = new Set<number>();
    diagram.edges.forEach((edge, i) => {
      const isUp = upstream.has(edge.from) && upstream.has(edge.to);
      const isDown = downstream.has(edge.from) && downstream.has(edge.to);
      if (isUp || isDown) edges.add(i);
    });
    return { pathNodes: nodes, pathEdges: edges };
  }, [diagram, node.id]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [playing, count]);

  // Any manual choice takes control back from autoplay.
  const go = (next: number) => {
    setPlaying(false);
    setIndex((next + count) % count);
  };

  return (
    <Frame as="figure" className="flex flex-col" aria-label={diagram.title}>
      <figcaption className="flex flex-col gap-1.5 border-b border-rule p-5 sm:p-6">
        <span className="t-eyebrow">Architecture · step through</span>
        <span className="t-card">{diagram.title}</span>
        <span className="max-w-[70ch] text-sm text-graphite">{diagram.caption}</span>
      </figcaption>

      {/* 16:10, reserved. Scrolls sideways on a narrow screen rather than
          shrinking the labels past readable; the step list below is the
          same content as text. */}
      <div
        className="overflow-x-auto border-b border-rule"
        tabIndex={0}
        role="group"
        aria-label={`${diagram.title} diagram`}
        data-lenis-prevent
      >
        <div className="min-w-[640px]" style={{ aspectRatio: "16 / 10" }}>
          <ArchitectureDiagram
            diagram={diagram}
            idPrefix={`arch-${uid}`}
            activeId={node.id}
            pathNodes={pathNodes}
            pathEdges={pathEdges}
            onSelect={(id) => go(diagram.nodes.findIndex((n) => n.id === id))}
            className="block h-full w-full"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-rule px-5 py-3 sm:px-6">
        <button type="button" className={button} onClick={() => go(index - 1)}>
          <span aria-hidden>←</span> Previous step
        </button>
        <button type="button" className={button} onClick={() => go(index + 1)}>
          Next step <span aria-hidden>→</span>
        </button>
        <button
          type="button"
          className={`${button} ${playing ? "border-accent text-accent" : ""}`}
          aria-pressed={playing}
          onClick={() => setPlaying((p) => !p)}
        >
          <span aria-hidden>{playing ? "❚❚" : "▶"}</span> Auto-play
        </button>
        <span className="t-meta ml-auto">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
      </div>

      <div aria-live="polite" className="grid gap-x-10 gap-y-6 p-5 sm:p-6 lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col gap-3">
          <p className="t-eyebrow">{node.sublabel}</p>
          <h3 className="t-card">{node.label}</h3>
          <p className="text-[0.9375rem] leading-relaxed">{node.spec.role}</p>
          <dl className="mt-1 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
            {node.spec.performance ? (
              <div className="flex flex-col gap-1">
                <dt className="t-eyebrow">Latency / throughput</dt>
                <dd className="t-num text-sm">
                  <Ph text={node.spec.performance} />
                </dd>
              </div>
            ) : null}
            <div className="flex flex-col gap-1">
              <dt className="t-eyebrow">Serialization format</dt>
              <dd className="t-num text-sm">{node.spec.format}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-3 border-t border-rule pt-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <p className="t-eyebrow">Why this over that</p>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex gap-3">
              <dt className="t-meta w-16 shrink-0 pt-0.5 text-accent">Chosen</dt>
              <dd className="font-medium">{node.spec.chosen}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="t-meta w-16 shrink-0 pt-0.5">Over</dt>
              <dd className="text-graphite">{node.spec.over}</dd>
            </div>
          </dl>
          <p className="text-[0.9375rem] leading-relaxed">{node.spec.because}</p>
        </div>
      </div>

      {diagram.disclaimer ? (
        <p className="t-meta border-t border-rule px-5 py-3 sm:px-6">{diagram.disclaimer}</p>
      ) : null}

      {/* Without JavaScript the stepper cannot step, so list every stage. */}
      <noscript>
        <ol className="flex flex-col gap-4 border-t border-rule p-5 text-sm sm:p-6">
          {diagram.nodes.map((n, i) => (
            <li key={n.id}>
              <strong>
                {i + 1}. {n.label}
              </strong>{" "}
              — {n.spec.role} Format: {n.spec.format}. Chosen: {n.spec.chosen}, over{" "}
              {n.spec.over.toLowerCase()}. {n.spec.because}
            </li>
          ))}
        </ol>
      </noscript>
    </Frame>
  );
}
