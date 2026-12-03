export * from "./types.ts";
export { LAYOUT, approxMeasure, layoutMap, overlaps, wrap, type LayoutOptions } from "./layout.ts";

/**
 * A soft curve between two points, bowed to one side by a fraction of its
 * length: how a relation between two nodes is drawn. SVG path data.
 */
export function curve(a: { x: number; y: number }, b: { x: number; y: number }, bow = 0.18): string {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const cx = Math.round((mx - dy * bow) * 10) / 10;
  const cy = Math.round((my + dx * bow) * 10) / 10;
  return `M${a.x} ${a.y}Q${cx} ${cy} ${b.x} ${b.y}`;
}
