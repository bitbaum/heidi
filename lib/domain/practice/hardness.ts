import type { PracticeItem } from "./types.ts";
import { KIND_META } from "./kinds/meta.ts";

/**
 * How hard a question is, from 0 (anyone who reads German gets it) to 1 (only
 * someone who knows this Zurich form does).
 *
 * ONE NUMBER, read by everything that orders or filters questions by
 * difficulty: «Harder» sittings, «hardest first», the expert drill. A
 * question-quality pass refines the inside of this function; the callers do
 * not change.
 *
 * What it rests on today:
 * - the item's level (1 like German, 2 by a sound rule, 3 different), which
 *   `levels.ts` derives from the pack and the situations;
 * - the rung: producing a form (build, translate, transform) is harder than
 *   recognising it.
 */
export function hardness(item: Pick<PracticeItem, "kind" | "source">): number {
  const level = (item.source as { level?: number } | undefined)?.level ?? 2;
  const byLevel = (level - 1) / 2;
  const produce = KIND_META[item.kind]?.rung === "produce" ? 1 : 0;
  return clamp01(0.7 * byLevel + 0.3 * produce);
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

/** Hardest first, ties kept in their given order. */
export function byHardness<T extends Pick<PracticeItem, "kind" | "source">>(items: readonly T[]): T[] {
  return items
    .map((item, at) => ({ item, at, h: hardness(item) }))
    .sort((a, b) => b.h - a.h || a.at - b.at)
    .map((x) => x.item);
}
