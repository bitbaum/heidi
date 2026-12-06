/**
 * The batch's rules: how many a day, when the free pool is too low to touch,
 * what counts as copied, and how a batch gets variety. Pure.
 */

/** Words in a row a retelling may share with the outlet's headline and teaser before it counts as copied. */
export const COPY_RUN = 6;

/**
 * Whether lines copy the outlet's wording: any run of `COPY_RUN` words of
 * `source` found again in one line. Names and figures are short; six words
 * in the same order are a sentence taken over.
 */
export function copiesSource(lines: readonly string[], source: string): boolean {
  const words = (t: string) => t.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const from = words(source);
  if (from.length < COPY_RUN) return false;
  const runs = new Set<string>();
  for (let i = 0; i + COPY_RUN <= from.length; i++) runs.add(from.slice(i, i + COPY_RUN).join(" "));
  return lines.some((line) => {
    const w = words(line);
    for (let i = 0; i + COPY_RUN <= w.length; i++) if (runs.has(w.slice(i, i + COPY_RUN).join(" "))) return true;
    return false;
  });
}

/** One item per source in turn (each source's order kept), so no source gets a second turn before every source had one. */
export function varied<T extends { article: { source: string } }>(items: readonly T[]): T[] {
  const bySource = new Map<string, T[]>();
  for (const item of items) bySource.set(item.article.source, [...(bySource.get(item.article.source) ?? []), item]);
  const queues = [...bySource.values()];
  const out: T[] = [];
  for (let round = 0; out.length < items.length; round++) for (const q of queues) if (q[round]) out.push(q[round]!);
  return out;
}

/** The day's batch from an env value: unset, the default; 0 or nonsense, off; never above the cap. */
export function perDay(raw: string | undefined, { fallback, cap }: { fallback: number; cap: number }): number {
  const value = raw?.trim();
  if (!value) return Math.min(fallback, cap);
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, cap) : 0;
}

/** A vendor counter as `@bitbaum/ai-kit`'s `onQuota` reports it (only the fields read here). */
export type QuotaLike = { remaining: number; limit: number | null; window: string };

/** Below this fraction of a day's allowance left, background work stops: the rest is for people (`BACKGROUND_POLICY`: never the last half). */
export const POOL_FLOOR = 0.5;

/** Whether the vendors' counters say the shared free pool is low: a day counter at half or less, or any counter empty. */
export function poolLow(readings: readonly QuotaLike[]): boolean {
  return readings.some((r) => r.remaining <= 0 || (r.window === "day" && r.limit !== null && r.limit > 0 && r.remaining / r.limit <= POOL_FLOOR));
}
