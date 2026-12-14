import type { ArchDiagram, ArchNode } from "@/lib/schema";

/*
  The drawing itself: a pure function of the diagram data and the current
  highlight, with no state of its own. Kept separate from the stepper so the
  project cards can reuse it as a static thumbnail.

  Canvas is 1000x625 (16:10). Edges are straight lines clipped to the node
  boxes, so moving a node in lib/architecture.ts re-routes its edges for free.
*/
export const CANVAS = { w: 1000, h: 625 };
const NODE = { w: 236, h: 88 };

function clipToBox(from: ArchNode, to: ArchNode, pad: number) {
  // Walk from `from`'s centre toward `to` until the ray leaves `from`'s box.
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const halfW = NODE.w / 2 + pad;
  const halfH = NODE.h / 2 + pad;
  const scale = Math.min(
    dx === 0 ? Infinity : halfW / Math.abs(dx),
    dy === 0 ? Infinity : halfH / Math.abs(dy),
  );
  return { x: from.x + dx * scale, y: from.y + dy * scale };
}

export function edgeGeometry(diagram: ArchDiagram, index: number) {
  const edge = diagram.edges[index];
  const from = diagram.nodes.find((n) => n.id === edge.from)!;
  const to = diagram.nodes.find((n) => n.id === edge.to)!;
  const a = clipToBox(from, to, 4);
  const b = clipToBox(to, from, 12);
  return { a, b, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
}

export default function ArchitectureDiagram({
  diagram,
  idPrefix,
  activeId = null,
  pathNodes,
  pathEdges,
  onSelect,
  className,
}: {
  diagram: ArchDiagram;
  /** Unique per instance: SVG marker ids are document-global. */
  idPrefix: string;
  activeId?: string | null;
  /** Nodes upstream or downstream of the active one. */
  pathNodes?: Set<string>;
  /** Indices of edges on the active path. */
  pathEdges?: Set<number>;
  /** Omit for a static, decorative rendering. */
  onSelect?: (id: string) => void;
  className?: string;
}) {
  const interactive = Boolean(onSelect);
  const arrow = `${idPrefix}-arrow`;
  const arrowLit = `${idPrefix}-arrow-lit`;

  return (
    <svg
      viewBox={`0 0 ${CANVAS.w} ${CANVAS.h}`}
      className={className}
      role={interactive ? "group" : "img"}
      aria-label={interactive ? `${diagram.title}: select a component` : diagram.title}
      aria-hidden={interactive ? undefined : true}
    >
      <defs>
        <marker id={arrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" fill="var(--graphite)" />
        </marker>
        <marker id={arrowLit} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" fill="var(--accent)" />
        </marker>
      </defs>

      {/* edges */}
      <g>
        {diagram.edges.map((edge, i) => {
          const { a, b, mid } = edgeGeometry(diagram, i);
          const lit = pathEdges?.has(i) ?? false;
          return (
            <g key={`${edge.from}-${edge.to}`}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={lit ? "var(--accent)" : "var(--graphite)"}
                strokeWidth={lit ? 2 : 1.25}
                strokeOpacity={lit ? 0.35 : 0.55}
                markerEnd={`url(#${lit ? arrowLit : arrow})`}
              />
              {/* Packets: a dashed overlay whose offset animates along the edge. */}
              {lit ? (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  className="edge-flow"
                />
              ) : null}
              {edge.label ? (
                <g>
                  <rect
                    x={mid.x - edge.label.length * 3.65 - 7}
                    y={mid.y - 11}
                    width={edge.label.length * 7.3 + 14}
                    height={22}
                    rx={11}
                    fill="var(--card)"
                    stroke="var(--rule)"
                  />
                  <text
                    x={mid.x}
                    y={mid.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={12}
                    fill="var(--graphite)"
                    style={{ fontFamily: "var(--font-jetbrains), monospace" }}
                  >
                    {edge.label}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </g>

      {/* nodes */}
      <g>
        {diagram.nodes.map((node, i) => {
          const active = node.id === activeId;
          const onPath = pathNodes?.has(node.id) ?? false;
          const x = node.x - NODE.w / 2;
          const y = node.y - NODE.h / 2;
          const radius = node.kind === "source" || node.kind === "sink" ? NODE.h / 2 : 12;

          return (
            <g
              key={node.id}
              role={interactive ? "button" : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-pressed={interactive ? active : undefined}
              aria-label={
                interactive
                  ? `Step ${i + 1} of ${diagram.nodes.length}: ${node.label}, ${node.sublabel}`
                  : undefined
              }
              onClick={interactive ? () => onSelect?.(node.id) : undefined}
              onKeyDown={
                interactive
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelect?.(node.id);
                      }
                    }
                  : undefined
              }
              style={{ cursor: interactive ? "pointer" : undefined }}
            >
              <rect
                x={x}
                y={y}
                width={NODE.w}
                height={NODE.h}
                rx={radius}
                fill={active ? "var(--accent-tint)" : "var(--card)"}
                stroke={active || onPath ? "var(--accent)" : "var(--graphite)"}
                strokeOpacity={active ? 1 : onPath ? 0.7 : 0.45}
                strokeWidth={active ? 2.5 : 1.25}
              />
              {/* A store reads as a cylinder: a second line under the top edge. */}
              {node.kind === "store" ? (
                <line
                  x1={x + 12}
                  x2={x + NODE.w - 12}
                  y1={y + 9}
                  y2={y + 9}
                  stroke={active || onPath ? "var(--accent)" : "var(--graphite)"}
                  strokeOpacity={0.45}
                />
              ) : null}
              <text
                x={node.x}
                y={node.y - 12}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={16.5}
                fontWeight={600}
                fill="var(--ink)"
                style={{ fontFamily: "var(--font-archivo), sans-serif", pointerEvents: "none" }}
              >
                {node.label}
              </text>
              <text
                x={node.x}
                y={node.y + 15}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={12.5}
                fill="var(--graphite)"
                style={{ fontFamily: "var(--font-jetbrains), monospace", pointerEvents: "none" }}
              >
                {String(i + 1).padStart(2, "0")} · {node.sublabel}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
