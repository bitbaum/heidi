import type { LaidCluster, LaidNode, MapCluster, MapLayout, MapNode, Measure, Rect } from "./types.ts";

/**
 * Where everything on a knowledge map goes, for a given width.
 *
 * NO PHYSICS. A force layout settles somewhere new on every load, so the
 * restaurant is top left today and bottom right tomorrow, and a map whose
 * places move cannot be learned. This is a packing: each cluster is a block
 * with its name on top, its nodes in rows under the name in the order given,
 * and the blocks in columns, shortest column first. Same input, same picture.
 *
 * LABELS CANNOT MEET. Every node owns a rectangle — its circle and its label
 * under it — and rows are packed so that no two rectangles touch. That is the
 * whole guarantee, and it holds at 320px because a row simply takes fewer
 * nodes. A single word too wide for the column is the one thing cut, and only
 * then.
 *
 * Pure: plain data in, coordinates out. The text width comes from `measure`,
 * which the browser answers with the real font (`canvas.measureText`) and a
 * test answers with `approxMeasure`.
 */

export const LAYOUT = {
  label: 12,
  labelLine: 15,
  heading: 13,
  headingLine: 18,
  rMin: 5,
  rMax: 14,
  /** Free space between two cells of a row. */
  cellGap: 12,
  rowGap: 12,
  columnGap: 36,
  clusterGap: 32,
  /** Below twice this (plus a gap) the map is one column. */
  minColumn: 300,
  /** A label of several words wraps at this width; one long word may go wider. */
  labelMax: 104,
  headingGap: 10,
} as const;

export type LayoutOptions = Partial<typeof LAYOUT> & { measure?: Measure };

/**
 * A text width without a browser: a little wider than most sans-serif faces,
 * so a layout computed with it still holds when the real font is narrower.
 */
export function approxMeasure(text: string, size: number): number {
  let em = 0;
  for (const c of text) {
    if (c === " ") em += 0.3;
    else if (/[ilIjtf.,:;'’!|]/.test(c)) em += 0.32;
    else if (/[mwMW@]/.test(c)) em += 0.9;
    else if (/[A-ZÄÖÜ]/.test(c)) em += 0.7;
    else if (/[Ѐ-ӿ]/.test(c)) em += 0.64;
    else em += 0.58;
  }
  return em * size;
}

/** Cut one word too wide for `max` into pieces that fit. The last resort, never the rule. */
function cutWord(word: string, max: number, size: number, measure: Measure): string[] {
  const out: string[] = [];
  let piece = "";
  for (const c of word) {
    if (piece && measure(piece + c, size) > max) {
      out.push(piece);
      piece = c;
    } else piece += c;
  }
  if (piece) out.push(piece);
  return out;
}

/**
 * Lines of `text`: words added while the line stays within `soft`; a word on
 * its own may run to `hard`, and is cut only past that.
 */
export function wrap(text: string, soft: number, hard: number, size: number, measure: Measure): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const joined = line ? `${line} ${word}` : word;
    if (!line || measure(joined, size) <= soft) {
      if (!line && measure(word, size) > hard) {
        const pieces = cutWord(word, hard, size, measure);
        lines.push(...pieces.slice(0, -1));
        line = pieces.at(-1) ?? "";
      } else line = joined;
      continue;
    }
    lines.push(line);
    if (measure(word, size) > hard) {
      const pieces = cutWord(word, hard, size, measure);
      lines.push(...pieces.slice(0, -1));
      line = pieces.at(-1) ?? "";
    } else line = word;
  }
  if (line) lines.push(line);
  return lines.length > 0 ? lines : [""];
}

/** A small, stable number from a string: the same node always sits the same few px off the row. */
function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

const round = (n: number) => Math.round(n * 10) / 10;

type Options = typeof LAYOUT & { measure: Measure };

function baselines(top: number, count: number, line: number, size: number): number[] {
  // The baseline sits about three quarters down a line box of this height.
  return Array.from({ length: count }, (_, i) => round(top + i * line + (line + size * 0.7) / 2));
}

function layoutCluster(
  cluster: MapCluster,
  nodes: readonly MapNode[],
  x0: number,
  y0: number,
  width: number,
  o: Options,
): { cluster: LaidCluster; nodes: LaidNode[]; mesh: [string, string][]; height: number } {
  const headingLines = wrap(cluster.label, width, width, o.heading, o.measure);
  const headingWidth = Math.min(width, Math.max(...headingLines.map((l) => o.measure(l, o.heading))));
  const headingH = headingLines.length * o.headingLine;

  const cells = nodes.map((node) => {
    const r = round(o.rMin + (o.rMax - o.rMin) * Math.sqrt(Math.min(1, Math.max(0, node.weight))));
    const lines = wrap(node.label, Math.min(o.labelMax, width), width, o.label, o.measure);
    const labelW = Math.min(width, Math.max(...lines.map((l) => o.measure(l, o.label))));
    return { node, r, lines, labelW, w: Math.max(2 * o.rMax, labelW) };
  });

  // Rows, greedily, in the order given.
  const rows: (typeof cells)[] = [];
  let used = 0;
  for (const cell of cells) {
    const row = rows.at(-1);
    if (row && used + o.cellGap + cell.w <= width) {
      row.push(cell);
      used += o.cellGap + cell.w;
    } else {
      rows.push([cell]);
      used = cell.w;
    }
  }

  const slot = 2 * o.rMax + 4;
  const laid: LaidNode[] = [];
  const rowIds: { id: string; x: number }[][] = [];
  let y = y0 + headingH + o.headingGap;
  for (const row of rows) {
    const lines = Math.max(...row.map((c) => c.lines.length));
    const h = slot + 4 + lines * o.labelLine;
    const total = row.reduce((sum, c) => sum + c.w, 0) + o.cellGap * (row.length - 1);
    let x = x0 + (width - total) / 2;
    const ids: { id: string; x: number }[] = [];
    for (const cell of row) {
      const cx = round(x + cell.w / 2);
      // A few px up or down, from the id: rows that read as a scatter, not a grid.
      const room = o.rMax - cell.r;
      const jitter = room > 0 ? ((hash(cell.node.id) % 7) - 3) * Math.min(1, room / 3) : 0;
      const cy = round(y + 2 + o.rMax + jitter);
      const top = y + slot + 4;
      laid.push({
        id: cell.node.id,
        cluster: cluster.id,
        x: cx,
        y: cy,
        r: cell.r,
        box: { x: round(x), y: round(y), w: round(cell.w), h: round(h) },
        label: {
          lines: cell.lines,
          x: cx,
          baselines: baselines(top, cell.lines.length, o.labelLine, o.label),
          rect: { x: round(cx - cell.labelW / 2), y: round(top), w: round(cell.labelW), h: cell.lines.length * o.labelLine },
        },
      });
      ids.push({ id: cell.node.id, x: cx });
      x += cell.w + o.cellGap;
    }
    rowIds.push(ids);
    y += h + o.rowGap;
  }

  // Neighbours in a row, and ONE line from each row to the row above, where they are closest.
  const mesh: [string, string][] = [];
  rowIds.forEach((row, k) => {
    for (let i = 0; i + 1 < row.length; i++) mesh.push([row[i]!.id, row[i + 1]!.id]);
    const above = rowIds[k - 1];
    if (!above) return;
    let best: [string, string] | null = null;
    let gap = Infinity;
    for (const a of above) {
      for (const b of row) {
        const d = Math.abs(a.x - b.x);
        if (d < gap) {
          gap = d;
          best = [a.id, b.id];
        }
      }
    }
    if (best) mesh.push(best);
  });

  const height = round((rows.length > 0 ? y - o.rowGap : y) - y0);
  const headingRect: Rect = { x: round(x0), y: round(y0), w: round(headingWidth), h: headingH };
  return {
    cluster: {
      id: cluster.id,
      box: { x: round(x0), y: round(y0), w: round(width), h: height },
      heading: { lines: headingLines, x: round(x0), baselines: baselines(y0, headingLines.length, o.headingLine, o.heading), rect: headingRect },
    },
    nodes: laid,
    mesh,
    height,
  };
}

/**
 * The whole map at `width`: clusters in the order given, each into the
 * column that is shortest so far (the first of equals), nodes in their
 * cluster's order.
 */
export function layoutMap(input: { clusters: readonly MapCluster[]; nodes: readonly MapNode[] }, width: number, options: LayoutOptions = {}): MapLayout {
  const o: Options = { ...LAYOUT, measure: approxMeasure, ...options };
  const w = Math.max(1, Math.floor(width));
  const columns = Math.max(1, Math.floor((w + o.columnGap) / (o.minColumn + o.columnGap)));
  const columnW = (w - o.columnGap * (columns - 1)) / columns;
  const heights = Array.from({ length: columns }, () => 0);

  const clusters: LaidCluster[] = [];
  const nodes: LaidNode[] = [];
  const mesh: [string, string][] = [];
  for (const cluster of input.clusters) {
    const own = input.nodes.filter((n) => n.cluster === cluster.id);
    if (own.length === 0) continue;
    const column = heights.indexOf(Math.min(...heights));
    const y = heights[column]! === 0 ? 0 : heights[column]! + o.clusterGap;
    const laid = layoutCluster(cluster, own, column * (columnW + o.columnGap), y, columnW, o);
    clusters.push(laid.cluster);
    nodes.push(...laid.nodes);
    mesh.push(...laid.mesh);
    heights[column] = y + laid.height;
  }

  // Nodes back in the order they were given, whatever order the clusters drew them in.
  const order = new Map(input.nodes.map((n, i) => [n.id, i]));
  nodes.sort((a, b) => order.get(a.id)! - order.get(b.id)!);

  return {
    width: w,
    height: Math.ceil(Math.max(0, ...heights)),
    clusters,
    nodes,
    mesh,
    type: { label: o.label, labelLine: o.labelLine, heading: o.heading, headingLine: o.headingLine },
  };
}

/** Whether two rectangles share any area. */
export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}
