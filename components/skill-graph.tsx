"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DUR, STAGGER } from "@/lib/motion";
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import {
  categories,
  projectsUsingSkill,
  skills,
  type CategoryId,
} from "@/lib/content";

/*
  Architecture note.

  d3-force owns mutable node objects and rewrites x/y/vx/vy on every tick.
  React must not read those during render, so the two are kept apart:

    NODE_DEFS / LINK_DEFS  immutable descriptors, computed once at module load
    simulation nodes       mutable clones, created inside the effect
    `positions` state      a plain snapshot copied out on each tick

  Render reads the descriptors and the snapshot. Only the drag handlers touch
  the mutable nodes, and only from event handlers.
*/

type NodeDef = {
  id: string;
  label: string;
  kind: "skill" | "hub";
  category: CategoryId;
  /** Shipped projects that used this skill — drives emphasis, honestly. */
  uses: number;
  w: number;
  h: number;
};

type SimNode = SimulationNodeDatum & NodeDef;
type SimLink = SimulationLinkDatum<SimNode>;

const HEIGHT = 540;
/** Below this width the simulation gives way to the grouped list. */
const MIN_WIDTH = 680;

function pillWidth(label: string, hub: boolean) {
  return label.length * (hub ? 8.2 : 7.1) + (hub ? 34 : 26);
}

const NODE_DEFS: NodeDef[] = [
  ...categories.map((c) => ({
    id: c.id,
    label: c.label,
    kind: "hub" as const,
    category: c.id,
    uses: 0,
    w: pillWidth(c.label, true),
    h: 34,
  })),
  ...skills.map((s) => ({
    id: s.id,
    label: s.id,
    kind: "skill" as const,
    category: s.category,
    uses: projectsUsingSkill(s.id).length,
    w: pillWidth(s.id, false),
    h: 28,
  })),
];

const LINK_DEFS = skills.map((s) => ({ source: s.category, target: s.id }));

const COLOR: Record<CategoryId, string> = Object.fromEntries(
  categories.map((c) => [c.id, c.color]),
) as Record<CategoryId, string>;

type Positions = Record<string, { x: number; y: number }>;

export default function SkillGraph() {
  const reduceMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const simRef = useRef<Simulation<SimNode, SimLink> | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const dragRef = useRef<{ node: SimNode; moved: boolean } | null>(null);

  const [width, setWidth] = useState(0);
  const [positions, setPositions] = useState<Positions>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const useGraph = width >= MIN_WIDTH && !reduceMotion;

  useEffect(() => {
    if (!useGraph) return;

    // Each category owns a quadrant, so the layout encodes the grouping
    // instead of landing wherever the physics happens to push it.
    const centers: Record<CategoryId, { x: number; y: number }> = {
      lang: { x: width * 0.25, y: HEIGHT * 0.28 },
      backend: { x: width * 0.72, y: HEIGHT * 0.29 },
      data: { x: width * 0.27, y: HEIGHT * 0.72 },
      db: { x: width * 0.74, y: HEIGHT * 0.71 },
    };

    // Mutable clones live only here. Seeded near their cluster so the opening
    // settle is short and calm rather than an explosion that resolves.
    const nodes: SimNode[] = NODE_DEFS.map((d) => {
      const c = centers[d.category];
      const node: SimNode = {
        ...d,
        x: c.x + (Math.random() - 0.5) * 110,
        y: c.y + (Math.random() - 0.5) * 110,
      };
      if (d.kind === "hub") {
        node.fx = c.x;
        node.fy = c.y;
      }
      return node;
    });
    const linkData: SimLink[] = LINK_DEFS.map((l) => ({ ...l }));
    nodesRef.current = nodes;

    // Clamp every node inside the canvas before snapshotting, otherwise the
    // charge force pushes outer pills past the edge and they render clipped.
    const PAD = 10;
    const tick = () => {
      const next: Positions = {};
      for (const n of nodes) {
        const halfW = n.w / 2 + PAD;
        const halfH = n.h / 2 + PAD;
        n.x = Math.max(halfW, Math.min(width - halfW, n.x ?? 0));
        n.y = Math.max(halfH, Math.min(HEIGHT - halfH, n.y ?? 0));
        next[n.id] = { x: n.x, y: n.y };
      }
      setPositions(next);
    };

    const sim = forceSimulation<SimNode, SimLink>(nodes)
      .force(
        "link",
        forceLink<SimNode, SimLink>(linkData)
          .id((d) => d.id)
          .distance(94)
          .strength(0.34),
      )
      .force("charge", forceManyBody<SimNode>().strength(-300))
      .force(
        "collide",
        // Collide on the pill's own width, so labels can never overlap and the
        // graph can never become a hairball.
        forceCollide<SimNode>()
          .radius((d) => d.w / 2 + 9)
          .strength(0.95),
      )
      .force("x", forceX<SimNode>((d) => centers[d.category].x).strength(0.09))
      .force("y", forceY<SimNode>((d) => centers[d.category].y).strength(0.11))
      .alpha(0.9)
      .alphaDecay(0.028) // settles in ~3s and then stops completely
      .on("tick", tick);

    simRef.current = sim;
    return () => {
      sim.stop();
      simRef.current = null;
    };
  }, [useGraph, width]);

  /* --- dragging: mouse and touch, via pointer events ---------------------- */

  const toSvg = useCallback(
    (clientX: number, clientY: number) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect || !rect.width) return { x: 0, y: 0 };
      const scale = width / rect.width;
      return { x: (clientX - rect.left) * scale, y: (clientY - rect.top) * scale };
    },
    [width],
  );

  const handleDown = (id: string) => (e: React.PointerEvent) => {
    const node = nodesRef.current.find((n) => n.id === id);
    if (!node || node.kind === "hub") return;
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    dragRef.current = { node, moved: false };
    simRef.current?.alphaTarget(0.22).restart();
    const p = toSvg(e.clientX, e.clientY);
    node.fx = p.x;
    node.fy = p.y;
  };

  const handleMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    d.moved = true;
    const p = toSvg(e.clientX, e.clientY);
    d.node.fx = p.x;
    d.node.fy = p.y;
  };

  const handleUp = (id: string) => (e: React.PointerEvent) => {
    const d = dragRef.current;
    dragRef.current = null;
    simRef.current?.alphaTarget(0);
    if (d) {
      d.node.fx = null;
      d.node.fy = null;
      // A press that never moved is a click.
      if (!d.moved) setSelected((cur) => (cur === id ? null : id));
    }
    (e.currentTarget as Element).releasePointerCapture?.(e.pointerId);
  };

  /* --- selection ---------------------------------------------------------- */

  const selectedProjects = selected ? projectsUsingSkill(selected) : [];
  /*
    Hover and selection share one focus model. Hover is transient and wins
    while it lasts, so scanning a dense graph stays instantly legible without
    committing to a click.
  */
  const focusId = hovered ?? selected;
  const focusCategory = focusId
    ? NODE_DEFS.find((n) => n.id === focusId)?.category
    : null;

  const dimmed = (n: NodeDef) => {
    if (!focusId || n.id === focusId) return false;
    // Keep the focused node's own cluster hub lit — that's its one real edge.
    if (n.kind === "hub") return n.category !== focusCategory;
    return true;
  };

  const edgeLit = (targetId: string, category: CategoryId) =>
    !focusId || targetId === focusId || category === focusCategory;

  const ready = Object.keys(positions).length > 0;

  return (
    <div ref={wrapRef} className="flex flex-col gap-8">
      {useGraph ? (
        <>
          <div className="overflow-hidden rounded-2xl border border-rule bg-card">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${width} ${HEIGHT}`}
              width="100%"
              className="block touch-none"
              style={{ opacity: ready ? 1 : 0, transition: "opacity 400ms" }}
              aria-label="Skills grouped by category. Select a skill to see the projects that used it."
              onPointerMove={handleMove}
            >
              <g>
                {LINK_DEFS.map((l) => {
                  const a = positions[l.source];
                  const b = positions[l.target];
                  if (!a || !b) return null;
                  const target = NODE_DEFS.find((n) => n.id === l.target)!;
                  return (
                    <line
                      key={l.target}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={COLOR[target.category]}
                      strokeWidth={focusId === l.target ? 1.8 : 1}
                      opacity={
                        !focusId ? 0.2 : focusId === l.target ? 0.75 : edgeLit(l.target, target.category) ? 0.22 : 0.04
                      }
                      style={{ transition: "opacity var(--dur-micro-slow) var(--ease-enter)" }}
                    />
                  );
                })}
              </g>

              <g>
                {NODE_DEFS.map((n) => {
                  const p = positions[n.id];
                  if (!p) return null;
                  const hub = n.kind === "hub";
                  const isSel = n.id === selected;
                  const color = COLOR[n.category];

                  return (
                    <g
                      key={n.id}
                      transform={`translate(${p.x - n.w / 2}, ${p.y - n.h / 2})`}
                      opacity={dimmed(n) ? 0.2 : 1}
                      style={{
                        cursor: hub ? "default" : "grab",
                        transition: "opacity var(--dur-micro-slow) var(--ease-enter)",
                      }}
                      onPointerDown={hub ? undefined : handleDown(n.id)}
                      onPointerUp={hub ? undefined : handleUp(n.id)}
                      onPointerEnter={hub ? undefined : () => setHovered(n.id)}
                      onPointerLeave={hub ? undefined : () => setHovered(null)}
                      data-cursor={hub ? undefined : "drag"}
                      tabIndex={hub ? undefined : 0}
                      role={hub ? undefined : "button"}
                      aria-pressed={hub ? undefined : isSel}
                      aria-label={
                        hub
                          ? undefined
                          : `${n.label}, used in ${n.uses} project${n.uses === 1 ? "" : "s"}`
                      }
                      onKeyDown={(e) => {
                        if (hub) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelected((c) => (c === n.id ? null : n.id));
                        }
                      }}
                    >
                      <rect
                        width={n.w}
                        height={n.h}
                        rx={n.h / 2}
                        fill={isSel ? color : "var(--card)"}
                        stroke={color}
                        strokeWidth={
                          focusId === n.id ? 2.2 : hub ? 1.6 : n.uses > 0 ? 1.3 : 1
                        }
                        strokeOpacity={hub || n.uses > 0 ? 1 : 0.4}

                      />
                      <text
                        x={n.w / 2}
                        y={n.h / 2}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={hub ? 13 : 12}
                        fontWeight={hub ? 600 : 500}
                        fill={isSel ? "#fff" : hub ? color : "var(--ink)"}
                        style={{
                          fontFamily: hub
                            ? "var(--font-archivo)"
                            : "var(--font-jetbrains)",
                          pointerEvents: "none",
                          letterSpacing: hub ? "0.04em" : "0",
                        }}
                      >
                        {n.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          <p className="t-meta">
            Drag a skill to disturb the layout · select one to see where it was
            used · a stronger outline means a shipped project used it
          </p>
        </>
      ) : (
        <StaticList selected={selected} onSelect={setSelected} />
      )}

      {/* The real skill -> project connection, shared from one data source. */}
      <div
        aria-live="polite"
        className="min-h-[9rem] rounded-2xl border border-rule bg-card p-6 sm:p-7"
      >
        {selected ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="t-card">{selected}</h2>
              <button
                onClick={() => setSelected(null)}
                className="t-meta transition-colors duration-200 hover:text-accent"
              >
                Clear
              </button>
            </div>

            {selectedProjects.length ? (
              <ul className="flex flex-col divide-y divide-rule">
                <AnimatePresence initial={false}>
                  {selectedProjects.map((p, i) => (
                    <motion.li
                      key={p.slug}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: {
                          duration: DUR.base,
                          ease: [0.16, 1, 0.3, 1],
                          delay: i * STAGGER.group,
                        },
                      }}
                      exit={{ opacity: 0, transition: { duration: DUR.micro } }}
                      className="will-change-transform"
                    >
                      <NextLink
                        href={`/projects#${p.slug}`}
                        className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3"
                      >
                        <span className="transition-colors duration-[var(--dur-micro)] group-hover:text-accent">
                          {p.title}
                        </span>
                        <span className="t-meta">{p.date}</span>
                      </NextLink>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            ) : (
              <p className="text-graphite">
                No project on this site uses {selected} yet — it&apos;s from
                coursework rather than something I&apos;ve published.
              </p>
            )}
          </div>
        ) : (
          <p className="text-graphite">
            Select a skill to see the projects that used it.
          </p>
        )}
      </div>
    </div>
  );
}

/** Narrow screens and reduced-motion get this instead of the simulation. */
function StaticList({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <div className="flex flex-col">
      {categories.map((category, i) => (
        <section
          key={category.id}
          className={`flex flex-col gap-4 py-6 ${i > 0 ? "border-t border-rule" : ""}`}
        >
          <h2 className="t-eyebrow" style={{ color: category.color }}>
            {category.label}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {skills
              .filter((s) => s.category === category.id)
              .map((s) => {
                const isSel = s.id === selected;
                const uses = projectsUsingSkill(s.id).length;
                return (
                  <li key={s.id}>
                    <button
                      onClick={() => onSelect(isSel ? null : s.id)}
                      aria-pressed={isSel}
                      className="rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-200"
                      style={{
                        borderColor: category.color,
                        opacity: uses > 0 ? 1 : 0.62,
                        background: isSel ? category.color : "var(--card)",
                        color: isSel ? "#fff" : "var(--ink)",
                      }}
                    >
                      {s.id}
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
