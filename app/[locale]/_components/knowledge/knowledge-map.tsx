"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LAYOUT, curve, layoutMap, type KnowledgeState, type MapCluster, type MapLink, type MapNode, type Measure } from "@/lib/visual/knowledge-map";

/**
 * A knowledge map, drawn: clusters with their names, nodes coloured by state,
 * a quiet mesh between neighbours, and — while a node is selected — the
 * relations it has across clusters.
 *
 * WRITTEN TO BE EXTRACTED, like the layout under it (`lib/visual/knowledge-map`).
 * It takes nodes and links as props and knows nothing of Heidi: no
 * dictionary, no store, no route. The second product that needs a map moves
 * this file and that folder into a kits package before writing a copy.
 *
 * THE LAYOUT IS MEASURED WITH THE REAL FONT. Labels are laid out with
 * `canvas.measureText` in the font the page actually renders, at the width
 * the map actually has, so "labels never overlap" is true of the glyphs on
 * the screen and not only of an estimate (AGENTS.md, "Layout").
 */

export type StatedNode = MapNode & { state: KnowledgeState };

/** How each state is drawn, from the app's colour tokens. Hollow → grey → dark, and the accent for what wobbles. */
const FILL: Record<KnowledgeState, string | null> = {
  new: null,
  started: "var(--color-surface-sunk)",
  weak: "var(--color-accent)",
  solid: "var(--color-fg-muted)",
  mastered: "var(--color-fg-primary)",
};

/** One dot of a state, for the map and for its legend. */
export function StateDot({ state, r, cx = 0, cy = 0, delay, className }: { state: KnowledgeState; r: number; cx?: number; cy?: number; delay?: number; className?: string }) {
  const fill = FILL[state];
  return (
    <g className={className}>
      {/* Every node is first an empty ring: what has not begun yet. */}
      <circle cx={cx} cy={cy} r={r} fill="var(--color-surface-page)" stroke="var(--color-fg-muted)" strokeWidth={1} strokeDasharray={state === "new" ? "2 2" : undefined} />
      {fill && (
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={fill}
          stroke={state === "started" ? "var(--color-fg-muted)" : "none"}
          strokeWidth={1}
          className="km-fill"
          style={delay !== undefined ? ({ "--km-delay": `${delay}ms` } as React.CSSProperties) : undefined}
        />
      )}
      {/* What sits gets a ring around it: the state is never told by colour alone. */}
      {state === "mastered" && <circle cx={cx} cy={cy} r={r + 2.5} fill="none" stroke="var(--color-fg-primary)" strokeWidth={1} />}
      {state === "weak" && <circle cx={cx} cy={cy} r={Math.max(1.5, r * 0.28)} fill="var(--color-surface-page)" />}
    </g>
  );
}

function canvasMeasure(family: string): Measure {
  const cache = new Map<string, number>();
  const ctx = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
  return (text, size) => {
    const key = `${size}|${text}`;
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    let width: number;
    if (ctx) {
      // Headings are set in semibold; labels in regular.
      ctx.font = `${size === LAYOUT.heading ? 600 : 400} ${size}px ${family}`;
      // A hair wider than measured: subpixel rounding must not decide whether two labels touch.
      width = ctx.measureText(text).width * 1.03 + 1;
    } else width = text.length * size * 0.6;
    cache.set(key, width);
    return width;
  };
}

const PAD = 6;

export function KnowledgeMap({
  clusters,
  nodes,
  links,
  selected,
  onSelect,
  onCluster,
  describe,
  label,
}: {
  clusters: readonly MapCluster[];
  nodes: readonly StatedNode[];
  /** Relations across clusters, drawn for the selected node only: a map at rest is calm. */
  links: readonly MapLink[];
  selected: string | null;
  onSelect: (id: string) => void;
  /** A cluster's name pressed, when the caller has something to open for it. */
  onCluster?: (id: string) => void;
  /** The accessible name of a node: its label and its state, in the reader's language. */
  describe: (node: StatedNode) => string;
  label: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<{ width: number; family: string } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const family = getComputedStyle(el).fontFamily || "sans-serif";
    const read = () => setFrame((prev) => (prev && Math.abs(prev.width - el.clientWidth) < 1 ? prev : { width: el.clientWidth, family }));
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    // The real font may arrive after the first measure: lay out again once it has.
    document.fonts?.ready.then(() => setFrame({ width: el.clientWidth, family })).catch(() => {});
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(
    () => (frame && frame.width > 0 ? layoutMap({ clusters, nodes }, frame.width, { measure: canvasMeasure(frame.family) }) : null),
    [frame, clusters, nodes],
  );

  const byId = useMemo(() => new Map(layout?.nodes.map((n) => [n.id, n]) ?? []), [layout]);
  const stated = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const related = useMemo(() => {
    if (!selected) return null;
    const out = new Set([selected]);
    for (const link of links) {
      if (link.from === selected) out.add(link.to);
      if (link.to === selected) out.add(link.from);
    }
    return out;
  }, [selected, links]);
  const clusterIndex = useMemo(() => new Map(clusters.map((c, i) => [c.id, i])), [clusters]);

  return (
    <div ref={box} className="w-full min-w-0">
      {!layout ? (
        <div className="min-h-[32rem]" aria-hidden="true" />
      ) : (
        <svg
          role="group"
          aria-label={label}
          width={layout.width}
          height={layout.height + 2 * PAD}
          viewBox={`0 ${-PAD} ${layout.width} ${layout.height + 2 * PAD}`}
          className="block max-w-full overflow-visible"
        >
          <g aria-hidden="true" stroke="var(--color-border-subtle)" strokeWidth={1}>
            {layout.mesh.map(([a, b]) => {
              const p = byId.get(a);
              const q = byId.get(b);
              if (!p || !q) return null;
              const dim = related && !(related.has(a) && related.has(b));
              return <line key={`${a}|${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} opacity={dim ? 0.35 : 1} />;
            })}
          </g>

          {selected && (
            <g aria-hidden="true" fill="none" stroke="var(--color-fg-primary)" strokeWidth={1.25} strokeDasharray="3 3">
              {links
                .filter((l) => l.from === selected || l.to === selected)
                .map((l) => {
                  const p = byId.get(l.from);
                  const q = byId.get(l.to);
                  return p && q ? <path key={`${l.from}>${l.to}`} d={curve(p, q)} /> : null;
                })}
            </g>
          )}

          {layout.clusters.map((c) => {
            const heading = (
              <text className="font-heading" fontSize={layout.type.heading} fontWeight={600} fill="var(--color-fg-primary)">
                {c.heading.lines.map((line, i) => (
                  <tspan key={i} x={c.heading.x} y={c.heading.baselines[i]}>
                    {line}
                  </tspan>
                ))}
              </text>
            );
            if (!onCluster) return <g key={c.id}>{heading}</g>;
            return (
              <g
                key={c.id}
                role="button"
                tabIndex={0}
                aria-label={c.heading.lines.join(" ")}
                className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[var(--color-fg-primary)]"
                onClick={() => onCluster(c.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onCluster(c.id);
                  }
                }}
              >
                <rect x={c.heading.rect.x - 4} y={c.heading.rect.y - 2} width={c.heading.rect.w + 8} height={c.heading.rect.h + 4} rx={4} fill="transparent" stroke="transparent" strokeWidth={1.5} />
                {heading}
              </g>
            );
          })}

          {layout.nodes.map((n, i) => {
            const node = stated.get(n.id)!;
            const dim = related !== null && !related.has(n.id);
            const on = selected === n.id;
            // Area by area, then node by node within: the map fills in the course's order.
            const delay = Math.min(1600, (clusterIndex.get(n.cluster) ?? 0) * 120 + i * 12);
            return (
              <g
                key={n.id}
                role="button"
                tabIndex={0}
                aria-label={describe(node)}
                aria-pressed={on}
                className="cursor-pointer outline-none [&:focus-visible>.km-ring]:opacity-100"
                opacity={dim ? 0.4 : 1}
                onClick={() => onSelect(n.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(n.id);
                  }
                }}
              >
                <rect x={n.box.x} y={n.box.y} width={n.box.w} height={n.box.h} fill="transparent" />
                <circle className="km-ring" cx={n.x} cy={n.y} r={n.r + 5} fill="none" stroke="var(--color-fg-primary)" strokeWidth={2} opacity={on ? 1 : 0} />
                <StateDot state={node.state} r={n.r} cx={n.x} cy={n.y} delay={delay} />
                <text
                  fontSize={layout.type.label}
                  textAnchor="middle"
                  fill="var(--color-fg-primary)"
                  stroke="var(--color-surface-page)"
                  strokeWidth={3}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {n.label.lines.map((line, k) => (
                    <tspan key={k} x={n.label.x} y={n.label.baselines[k]}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
