"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceRadial,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import Frame from "./ui/frame";
import { CloseIcon } from "./ui/icons";
import { GRAPH_HEIGHT } from "./skills/constants";
import {
  categories,
  skills,
  skillsOfWork,
  works,
  worksUsingSkill,
  type CategoryId,
} from "@/lib/content";
import { useReducedMotionPref } from "@/lib/prefs";

/*
  Interactive physics skill graph.

  Three kinds of node: category hubs, skills, and the work (projects and the
  internship) that used them. Hub-to-skill links give the clusters their
  shape; skill-to-work links are the real content, taken straight from
  `skillsUsed` in lib/content.ts, so the graph cannot claim an edge the data
  does not have.

  d3-force only, not all of d3: the simulation is the one part that is hard to
  write well by hand, and the rendering is plain React SVG. d3 owns mutable
  node objects and rewrites x/y on every tick; React must not read those
  during render, so the two are kept apart:

    NODES / LINKS          immutable descriptors, computed once at module load
    simulation nodes       mutable clones, created inside the effect
    `positions` state      a plain snapshot copied out on each tick

  A canvas renderer was considered and rejected: at ~40 nodes SVG is cheap,
  and it keeps every node a focusable, labelled control, which a canvas cannot
  be. Nothing here is drag-only (WCAG 2.5.7): selection is a click or
  Enter/Space, and pinning has arrow-key and button equivalents.
*/

type Kind = "hub" | "skill" | "work";

type NodeDef = {
  key: string;
  id: string;
  label: string;
  kind: Kind;
  category: CategoryId | null;
  /** How many projects or roles used this skill. Drives emphasis, honestly. */
  uses: number;
  w: number;
  h: number;
  /** Resting row for work nodes, which sit in a column down the middle. */
  row: number;
};

type SimNode = SimulationNodeDatum & NodeDef;
type SimLink = SimulationLinkDatum<SimNode> & { usage: boolean };
type Positions = Record<string, { x: number; y: number }>;

const HEIGHT = GRAPH_HEIGHT;
const PAD = 10;
const NUDGE = 24;

const hubKey = (id: string) => `hub:${id}`;
const skillKey = (id: string) => `skill:${id}`;
const workKey = (id: string) => `work:${id}`;

const NODES: NodeDef[] = [
  ...categories.map((c) => ({
    key: hubKey(c.id),
    id: c.id,
    label: c.label,
    kind: "hub" as const,
    category: c.id,
    uses: 0,
    w: c.label.length * 8.4 + 34,
    h: 34,
    row: 0,
  })),
  ...skills.map((s) => ({
    key: skillKey(s.id),
    id: s.id,
    label: s.id,
    kind: "skill" as const,
    category: s.category,
    uses: worksUsingSkill(s.id).length,
    w: s.id.length * 7.3 + 26,
    h: 28,
    row: 0,
  })),
  ...works.map((w, i) => ({
    key: workKey(w.id),
    id: w.id,
    label: w.short,
    kind: "work" as const,
    category: null,
    uses: 0,
    w: w.short.length * 7.6 + 30,
    h: 32,
    row: i,
  })),
];

const NODE_BY_KEY = new Map(NODES.map((n) => [n.key, n]));

/** Hub -> skill: the cluster skeleton. */
const STRUCTURE = skills.map((s) => ({
  source: hubKey(s.category),
  target: skillKey(s.id),
}));

/** Skill -> work: where each skill was actually applied. */
const USAGE = works.flatMap((w) =>
  skillsOfWork(w.id).map((use) => ({
    source: skillKey(use.skill),
    target: workKey(w.id),
  })),
);

const NEIGHBOURS = new Map<string, Set<string>>();
for (const link of [...STRUCTURE, ...USAGE]) {
  if (!NEIGHBOURS.has(link.source)) NEIGHBOURS.set(link.source, new Set());
  if (!NEIGHBOURS.has(link.target)) NEIGHBOURS.set(link.target, new Set());
  NEIGHBOURS.get(link.source)!.add(link.target);
  NEIGHBOURS.get(link.target)!.add(link.source);
}

const COLOR = Object.fromEntries(
  categories.map((c) => [c.id, c.color]),
) as Record<CategoryId, string>;
const CATEGORY_LABEL = Object.fromEntries(
  categories.map((c) => [c.id, c.label]),
) as Record<CategoryId, string>;

/** Unpins every node except the hubs and the one currently selected. */
function releaseAll(nodes: SimNode[], keep: string | null) {
  for (const node of nodes) {
    if (node.kind !== "hub" && node.key !== keep) {
      node.fx = null;
      node.fy = null;
    }
  }
}

const toolbarButton =
  "inline-flex min-h-8 items-center gap-2 rounded-full border border-rule bg-card px-3 text-sm text-ink transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent";

export default function SkillGraph() {
  const reduced = useReducedMotionPref();
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const simRef = useRef<Simulation<SimNode, SimLink> | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const dragRef = useRef<{ node: SimNode; moved: boolean } | null>(null);
  const flushRef = useRef<() => void>(() => {});
  // While the inspector is open it covers the right of the canvas, so the
  // layout is re-homed into the space that is still visible.
  const insetRef = useRef(0);
  const rehomeRef = useRef<() => void>(() => {});

  const [width, setWidth] = useState(0);
  const [positions, setPositions] = useState<Positions>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [sticky, setSticky] = useState(false);
  const [pinned, setPinned] = useState<string[]>([]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /* --- simulation ----------------------------------------------------------- */

  useEffect(() => {
    if (width < 320) return;

    // Each category owns a corner and the work sits in a column between
    // them, so the layout encodes the grouping instead of landing wherever
    // the physics happens to push it.
    const usable = () => width - insetRef.current;
    const centerOf = (category: CategoryId) => {
      const w = usable();
      return {
        lang: { x: w * 0.2, y: HEIGHT * 0.26 },
        backend: { x: w * 0.8, y: HEIGHT * 0.27 },
        data: { x: w * 0.2, y: HEIGHT * 0.74 },
        db: { x: w * 0.8, y: HEIGHT * 0.75 },
      }[category];
    };
    const workCount = works.length;
    const home = (n: NodeDef) =>
      n.kind === "work"
        ? {
            x: usable() * 0.5,
            y: HEIGHT * (0.12 + (0.76 * n.row) / Math.max(1, workCount - 1)),
          }
        : centerOf(n.category as CategoryId);

    // Seeded near home so the opening settle is short and calm rather than
    // an explosion that resolves.
    const nodes: SimNode[] = NODES.map((d) => {
      const c = home(d);
      const node: SimNode = {
        ...d,
        x: c.x + (Math.random() - 0.5) * (d.kind === "work" ? 30 : 110),
        y: c.y + (Math.random() - 0.5) * (d.kind === "work" ? 10 : 110),
      };
      if (d.kind === "hub") {
        node.fx = c.x;
        node.fy = c.y;
      }
      return node;
    });
    nodesRef.current = nodes;

    const links: SimLink[] = [
      ...STRUCTURE.map((l) => ({ ...l, usage: false })),
      ...USAGE.map((l) => ({ ...l, usage: true })),
    ];

    // Keep every node inside the canvas before snapshotting; otherwise the
    // charge force pushes outer pills past the edge and they render clipped.
    const flush = () => {
      const next: Positions = {};
      for (const n of nodes) {
        const halfW = n.w / 2 + PAD;
        const halfH = n.h / 2 + PAD;
        n.x = Math.max(halfW, Math.min(usable() - halfW, n.x ?? 0));
        n.y = Math.max(halfH, Math.min(HEIGHT - halfH, n.y ?? 0));
        next[n.key] = { x: n.x, y: n.y };
      }
      setPositions(next);
    };
    flushRef.current = flush;

    const sim = forceSimulation<SimNode, SimLink>(nodes)
      .force(
        "link",
        forceLink<SimNode, SimLink>(links)
          .id((d) => d.key)
          // Structure holds clusters together; usage only suggests, so a
          // project shared by two clusters does not tear them out of place.
          .distance((l) => (l.usage ? 190 : 84))
          .strength((l) => (l.usage ? 0.015 : 0.42)),
      )
      .force("charge", forceManyBody<SimNode>().strength(-230))
      .force(
        "collide",
        // Collide on the pill's own width, so labels can never overlap.
        forceCollide<SimNode>()
          .radius((d) => d.w / 2 + 7)
          .strength(0.95),
      )
      .force(
        "x",
        forceX<SimNode>((d) => home(d).x).strength((d) =>
          d.kind === "work" ? 0.22 : 0.1,
        ),
      )
      .force(
        "y",
        forceY<SimNode>((d) => home(d).y).strength((d) =>
          d.kind === "work" ? 0.2 : 0.12,
        ),
      )
      .velocityDecay(0.34)
      .alpha(0.9)
      .alphaDecay(0.03); // settles in about three seconds, then stops

    if (reduced) {
      // No animation: solve the layout in one go and draw the result.
      sim.stop();
      sim.tick(320);
      flush();
    } else {
      sim.on("tick", flush);
    }

    // Moves the hubs and every node's resting x when the usable width changes.
    rehomeRef.current = () => {
      for (const n of nodes) {
        if (n.kind === "hub") {
          const c = home(n);
          n.fx = c.x;
          n.fy = c.y;
        }
      }
      sim.force(
        "x",
        forceX<SimNode>((d) => home(d).x).strength((d) =>
          d.kind === "work" ? 0.22 : 0.1,
        ),
      );
    };

    simRef.current = sim;
    return () => {
      sim.stop();
      simRef.current = null;
    };
  }, [width, reduced]);

  const pinnedRef = useRef<string[]>([]);
  useEffect(() => {
    pinnedRef.current = pinned;
  }, [pinned]);

  /* --- selection pulls its neighbours inward ------------------------------- */

  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;
    const nodes = nodesRef.current;
    const focus = selected ? nodes.find((n) => n.key === selected) : null;

    // Make room for the inspector, which overlays the right of the canvas.
    insetRef.current =
      focus && focus.kind !== "hub" ? Math.min(336, width * 0.42) : 0;
    rehomeRef.current();

    if (focus) {
      const near = NEIGHBOURS.get(focus.key) ?? new Set<string>();
      // Hold the selected node still, inside the visible area, and draw what
      // it connects to toward it by modulating a radial force per node.
      const maxX = width - insetRef.current - focus.w / 2 - 16;
      const fx = Math.min(focus.x ?? 0, maxX);
      const fy = focus.y ?? 0;
      if (focus.kind !== "hub") {
        focus.fx = fx;
        focus.fy = fy;
      }
      sim.force(
        "focus",
        forceRadial<SimNode>(
          focus.kind === "work" ? 150 : 128,
          fx,
          fy,
        ).strength((d) => (near.has(d.key) && d.kind !== "hub" ? 0.42 : 0)),
      );
    } else {
      sim.force("focus", null);
    }

    if (reduced) {
      sim.alpha(0.6);
      sim.tick(140);
      flushRef.current();
    } else {
      sim.alpha(0.7).restart();
    }

    return () => {
      // Release the hold unless the reader pinned the node themselves.
      if (
        focus &&
        focus.kind !== "hub" &&
        !pinnedRef.current.includes(focus.key)
      ) {
        focus.fx = null;
        focus.fy = null;
      }
    };
  }, [selected, reduced, width]);

  const reheat = (alpha = 0.3) => {
    const sim = simRef.current;
    if (!sim) return;
    if (reduced) {
      sim.alpha(alpha);
      sim.tick(120);
      flushRef.current();
    } else {
      sim.alpha(alpha).restart();
    }
  };

  /* --- dragging: mouse and touch, via pointer events ----------------------- */

  const toSvg = useCallback(
    (clientX: number, clientY: number) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect || !rect.width) return { x: 0, y: 0 };
      const scale = width / rect.width;
      return {
        x: (clientX - rect.left) * scale,
        y: (clientY - rect.top) * scale,
      };
    },
    [width],
  );

  const handleDown = (key: string) => (e: React.PointerEvent) => {
    const node = nodesRef.current.find((n) => n.key === key);
    if (!node || node.kind === "hub") return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    dragRef.current = { node, moved: false };
  };

  const handleMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    if (!d.moved) {
      d.moved = true;
      if (!reduced) simRef.current?.alphaTarget(0.24).restart();
    }
    const p = toSvg(e.clientX, e.clientY);
    d.node.fx = p.x;
    d.node.fy = p.y;
    if (reduced) {
      d.node.x = p.x;
      d.node.y = p.y;
      flushRef.current();
    }
  };

  const handleUp = (key: string) => (e: React.PointerEvent) => {
    const d = dragRef.current;
    dragRef.current = null;
    simRef.current?.alphaTarget(0);
    (e.currentTarget as Element).releasePointerCapture?.(e.pointerId);
    if (!d) return;

    if (!d.moved) {
      // A press that never moved is a click.
      setSelected((current) => (current === key ? null : key));
      return;
    }
    if (sticky) {
      // Sticky placement: it stays where it was dropped.
      setPinned((list) => (list.includes(key) ? list : [...list, key]));
    } else if (selected !== key) {
      // Elastic return: let go and the forces spring it back.
      d.node.fx = null;
      d.node.fy = null;
      reheat(0.4);
    }
  };

  /* --- keyboard equivalents for everything the pointer can do -------------- */

  const handleKey = (key: string) => (e: React.KeyboardEvent) => {
    const node = nodesRef.current.find((n) => n.key === key);
    if (!node) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected((current) => (current === key ? null : key));
      return;
    }
    if (e.key === "Escape") {
      setSelected(null);
      return;
    }

    const step: Record<string, [number, number]> = {
      ArrowLeft: [-NUDGE, 0],
      ArrowRight: [NUDGE, 0],
      ArrowUp: [0, -NUDGE],
      ArrowDown: [0, NUDGE],
    };
    if (step[e.key]) {
      // Arrow keys move a node and pin it: the keyboard's drag-and-drop.
      e.preventDefault();
      const [dx, dy] = step[e.key];
      node.fx = (node.x ?? 0) + dx;
      node.fy = (node.y ?? 0) + dy;
      setPinned((list) => (list.includes(key) ? list : [...list, key]));
      reheat(0.3);
      return;
    }
    if (
      e.key === "Delete" ||
      e.key === "Backspace" ||
      e.key.toLowerCase() === "u"
    ) {
      e.preventDefault();
      if (selected !== key) {
        node.fx = null;
        node.fy = null;
      }
      setPinned((list) => list.filter((k) => k !== key));
      reheat(0.4);
    }
  };

  const resetLayout = () => {
    releaseAll(nodesRef.current, selected);
    setPinned([]);
    reheat(0.7);
  };

  /* --- focus model ----------------------------------------------------------- */

  // Hover is transient and wins while it lasts, so scanning a dense graph
  // stays legible without committing to a click.
  const focusKey = hovered ?? selected;
  const near = focusKey
    ? (NEIGHBOURS.get(focusKey) ?? new Set<string>())
    : null;
  const isLit = (key: string) =>
    !focusKey || key === focusKey || Boolean(near?.has(key));
  const ready = Object.keys(positions).length > 0;
  const selectedNode = selected ? (NODE_BY_KEY.get(selected) ?? null) : null;

  return (
    <div className="flex flex-col gap-4">
      <Frame
        className="relative overflow-hidden"
        onKeyDown={(e) => {
          if (e.key === "Escape") setSelected(null);
        }}
      >
        <div className="flex min-h-[3.25rem] flex-wrap items-center gap-2 border-b border-rule px-4 py-2">
          <ul
            className="flex flex-wrap items-center gap-x-4 gap-y-1"
            aria-label="Legend"
          >
            {categories.map((c) => (
              <li
                key={c.id}
                className="t-meta flex items-center gap-1.5 text-ink"
              >
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full"
                  style={{ background: c.color }}
                />
                {c.label}
              </li>
            ))}
            <li className="t-meta flex items-center gap-1.5 text-ink">
              <span
                aria-hidden
                className="h-2.5 w-3.5 rounded-[3px] border border-ink"
              />
              Project or role
            </li>
          </ul>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              aria-pressed={sticky}
              onClick={() => setSticky((s) => !s)}
              className={`${toolbarButton} ${sticky ? "border-accent bg-accent-tint" : ""}`}
            >
              Pin where dropped
            </button>
            <button
              type="button"
              onClick={resetLayout}
              className={toolbarButton}
            >
              Reset layout
            </button>
          </div>
        </div>

        <div ref={wrapRef} style={{ height: HEIGHT }}>
          {width > 0 ? (
            <svg
              ref={svgRef}
              viewBox={`0 0 ${width} ${HEIGHT}`}
              width="100%"
              height={HEIGHT}
              className="block touch-none"
              style={{ opacity: ready ? 1 : 0, transition: "opacity 400ms" }}
              role="group"
              aria-label="Skills graph. Each skill is linked to the projects and roles that used it."
              onPointerMove={handleMove}
            >
              {/* cluster skeleton */}
              <g>
                {STRUCTURE.map((l) => {
                  const a = positions[l.source];
                  const b = positions[l.target];
                  if (!a || !b) return null;
                  const target = NODE_BY_KEY.get(l.target)!;
                  const lit =
                    !focusKey || l.target === focusKey || l.source === focusKey;
                  return (
                    <line
                      key={`${l.source}-${l.target}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={COLOR[target.category as CategoryId]}
                      strokeWidth={1}
                      opacity={focusKey ? (lit ? 0.5 : 0.05) : 0.22}
                      style={{
                        transition:
                          "opacity var(--dur-micro-slow) var(--ease-enter)",
                      }}
                    />
                  );
                })}
              </g>

              {/* usage: skill -> work. Faint until something is in focus. */}
              <g>
                {USAGE.map((l) => {
                  const a = positions[l.source];
                  const b = positions[l.target];
                  if (!a || !b) return null;
                  const skill = NODE_BY_KEY.get(l.source)!;
                  const color = COLOR[skill.category as CategoryId];
                  const active =
                    Boolean(focusKey) &&
                    (l.source === focusKey || l.target === focusKey);
                  return (
                    <line
                      key={`${l.source}-${l.target}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={color}
                      strokeWidth={active ? 2 : 1}
                      strokeLinecap="round"
                      opacity={active ? 1 : focusKey ? 0.03 : 0.1}
                      style={{
                        // The glow on an active path.
                        filter: active
                          ? `drop-shadow(0 0 4px ${color})`
                          : undefined,
                        transition:
                          "opacity var(--dur-micro-slow) var(--ease-enter)",
                      }}
                    />
                  );
                })}
              </g>

              <g>
                {NODES.map((n) => {
                  const p = positions[n.key];
                  if (!p) return null;
                  const hub = n.kind === "hub";
                  const work = n.kind === "work";
                  const isSelected = n.key === selected;
                  const isPinned = pinned.includes(n.key);
                  const color = work
                    ? "var(--ink)"
                    : COLOR[n.category as CategoryId];
                  const onColor = work ? "var(--paper)" : "var(--cat-on)";

                  const label = hub
                    ? undefined
                    : work
                      ? `${n.label}, project or role, uses ${NEIGHBOURS.get(n.key)?.size ?? 0} listed skills${isPinned ? ", pinned" : ""}`
                      : `${n.label}, ${CATEGORY_LABEL[n.category as CategoryId]}, used in ${n.uses} project${n.uses === 1 ? "" : "s"} or roles${isPinned ? ", pinned" : ""}`;

                  return (
                    <g
                      key={n.key}
                      transform={`translate(${p.x - n.w / 2}, ${p.y - n.h / 2})`}
                      // Unrelated nodes drop to 18% while something is in focus.
                      opacity={isLit(n.key) ? 1 : 0.18}
                      style={{
                        cursor: hub ? "default" : "grab",
                        transition:
                          "opacity var(--dur-micro-slow) var(--ease-enter)",
                      }}
                      onPointerDown={hub ? undefined : handleDown(n.key)}
                      onPointerUp={hub ? undefined : handleUp(n.key)}
                      onPointerEnter={hub ? undefined : () => setHovered(n.key)}
                      onPointerLeave={hub ? undefined : () => setHovered(null)}
                      onFocus={hub ? undefined : () => setHovered(null)}
                      tabIndex={hub ? undefined : 0}
                      role={hub ? undefined : "button"}
                      aria-pressed={hub ? undefined : isSelected}
                      aria-label={label}
                      onKeyDown={hub ? undefined : handleKey(n.key)}
                    >
                      <rect
                        width={n.w}
                        height={n.h}
                        rx={work ? 7 : n.h / 2}
                        fill={isSelected ? color : "var(--card)"}
                        stroke={color}
                        strokeWidth={
                          focusKey === n.key
                            ? 2.2
                            : hub || work
                              ? 1.5
                              : n.uses > 0
                                ? 1.3
                                : 1
                        }
                        strokeOpacity={hub || work || n.uses > 0 ? 1 : 0.45}
                        strokeDasharray={
                          !hub && !work && n.uses === 0 ? "3 3" : undefined
                        }
                      />
                      <text
                        x={n.w / 2}
                        y={n.h / 2}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={hub ? 13 : 12}
                        fontWeight={hub || work ? 600 : 500}
                        fill={isSelected ? onColor : hub ? color : "var(--ink)"}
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
                      {isPinned ? (
                        <circle
                          cx={n.w - 3}
                          cy={3}
                          r={3.5}
                          fill="var(--accent)"
                          stroke="var(--card)"
                          strokeWidth={1.5}
                        />
                      ) : null}
                    </g>
                  );
                })}
              </g>
            </svg>
          ) : null}
        </div>

        {/* slide-over inspector, in step with the selection */}
        <AnimatePresence>
          {selectedNode && selectedNode.kind !== "hub" ? (
            <motion.aside
              key={selectedNode.key}
              aria-label={`${selectedNode.label} details`}
              initial={reduced ? { opacity: 0 } : { x: "100%" }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { x: "100%" }}
              transition={{
                duration: reduced ? 0 : 0.36,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute bottom-0 right-0 top-[3.25rem] z-10 flex w-[21rem] max-w-[88%] flex-col border-l border-rule bg-card shadow-2xl"
              data-lenis-prevent
            >
              <Inspector
                node={selectedNode}
                onClose={() => setSelected(null)}
                onSelect={setSelected}
              />
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </Frame>

      <p className="t-meta">
        Click or press Enter to select. Drag to move a node; it springs back
        unless “Pin where dropped” is on. With a node focused, arrow keys move
        and pin it and U unpins. A dashed outline means no published project
        uses that skill yet.
      </p>
    </div>
  );
}

/* --- Inspector --------------------------------------------------------------- */

function Inspector({
  node,
  onClose,
  onSelect,
}: {
  node: NodeDef;
  onClose: () => void;
  onSelect: (key: string) => void;
}) {
  const isWork = node.kind === "work";
  const uses = isWork ? [] : worksUsingSkill(node.id);
  const work = isWork ? works.find((w) => w.id === node.id) : null;
  const stack = isWork ? skillsOfWork(node.id) : [];

  return (
    <>
      <div className="flex items-start justify-between gap-4 border-b border-rule p-5">
        <div className="flex flex-col gap-1.5">
          <p
            className="t-eyebrow"
            style={node.category ? { color: COLOR[node.category] } : undefined}
          >
            {isWork
              ? "Project or role"
              : CATEGORY_LABEL[node.category as CategoryId]}
          </p>
          <h2 className="t-card">{isWork ? work?.title : node.label}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-rule text-graphite transition-colors duration-[var(--dur-micro)] hover:border-accent hover:text-accent"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <div
        className="flex-1 overflow-y-auto overscroll-contain p-5"
        aria-live="polite"
      >
        {isWork && work ? (
          <div className="flex flex-col gap-5">
            <NextLink
              href={work.href}
              className="inline-flex min-h-6 w-fit items-center text-sm text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
            >
              {work.kind === "project" ? "Open the case study" : "See the role"}{" "}
              →
            </NextLink>
            <p className="t-eyebrow">Skills applied · {stack.length}</p>
            <ul className="flex flex-col divide-y divide-rule">
              {stack.map((use) => (
                <li key={use.skill} className="py-3 first:pt-0">
                  <button
                    type="button"
                    onClick={() => onSelect(skillKey(use.skill))}
                    className="t-num min-h-6 text-left text-sm font-medium underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
                  >
                    {use.skill}
                  </button>
                  <p className="mt-1 text-sm text-graphite">{use.context}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : uses.length ? (
          <div className="flex flex-col gap-5">
            <p className="t-eyebrow">Applied in · {uses.length}</p>
            <ul className="flex flex-col divide-y divide-rule">
              {uses.map((use) => (
                <li key={use.id} className="py-3 first:pt-0">
                  <NextLink
                    href={use.href}
                    className="inline-flex min-h-6 items-center text-sm font-medium underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
                  >
                    {use.title}
                  </NextLink>
                  <p className="mt-1 text-sm text-graphite">{use.context}</p>
                  <button
                    type="button"
                    onClick={() => onSelect(workKey(use.id))}
                    className="t-meta mt-1.5 min-h-6 underline decoration-rule underline-offset-4 hover:text-accent"
                  >
                    Show its full stack
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-graphite">
            No project on this site uses {node.label} yet. It&apos;s from
            coursework rather than something I&apos;ve published.
          </p>
        )}
      </div>
    </>
  );
}
