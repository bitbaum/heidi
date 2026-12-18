import type { Run } from "../../db/run.ts";
import { FUNNEL_STEPS, type FunnelStep } from "../metrics/funnel.ts";

/**
 * READING THE PRODUCT'S COUNTS (`funnel_counts`, `ai_model_days`, written by
 * the product since 2026-12-17; `docs/engineering/product-metrics.md`).
 *
 * The funnel is counts of events, not of people: a person who opens the
 * plans twice counts twice, and `first_round` counts once per tab. So a step
 * against the one before is a ratio of counts, shown as such and never
 * called a conversion rate of people; it can pass 100%.
 *
 * The fallback rate is the share of model calls the first model of a chain
 * did not serve. A link skipped without a report (no key, a vendor already
 * ruled out) is not counted as a fallback, so the rate is a lower bound.
 */

export const WINDOW_DAYS = 30;

const num = (value: unknown) => Number(value ?? 0) || 0;
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** The window's first and last day (UTC), inclusive, and the same length before it. */
export function windows(now: Date, days = WINDOW_DAYS) {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end.getTime() - (days - 1) * 86_400_000);
  const prevEnd = new Date(start.getTime() - 86_400_000);
  const prevStart = new Date(prevEnd.getTime() - (days - 1) * 86_400_000);
  return { from: iso(start), to: iso(end), prevFrom: iso(prevStart), prevTo: iso(prevEnd) };
}

export type FunnelRow = {
  step: FunnelStep;
  count: number;
  /** The same window before. */
  before: number;
  /** This step's count per 100 of the step before it; null for the first step or when the step before is zero. */
  per100: number | null;
  /** By who the visitor was (`guest`, `free`, `plus`, `max`); for checkout and paid, the pass being bought. */
  byAudience: Record<string, number>;
};

export type FunnelReport = { from: string; to: string; courses: string[]; rows: FunnelRow[]; total: number };

/** Sums per step, in the funnel's order, for one course or all. */
export function funnelFrom(rows: readonly { step: string; course: string; audience: string; count: number; current: boolean }[], course: string | null): Omit<FunnelReport, "from" | "to"> {
  const courses = [...new Set(rows.map((r) => r.course))].sort();
  const pick = rows.filter((r) => course === null || r.course === course);
  const out: FunnelRow[] = FUNNEL_STEPS.map((step) => {
    const mine = pick.filter((r) => r.step === step);
    const byAudience: Record<string, number> = {};
    let count = 0;
    let before = 0;
    for (const r of mine) {
      if (r.current) {
        count += r.count;
        byAudience[r.audience] = (byAudience[r.audience] ?? 0) + r.count;
      } else before += r.count;
    }
    return { step, count, before, per100: null, byAudience };
  });
  out.forEach((row, i) => {
    const prev = out[i - 1];
    row.per100 = prev && prev.count > 0 ? Math.round((row.count / prev.count) * 100) : null;
  });
  return { courses, rows: out, total: out.reduce((s, r) => s + r.count, 0) };
}

export async function funnelReport(run: Run, now: Date = new Date(), course: string | null = null, days = WINDOW_DAYS): Promise<FunnelReport> {
  const w = windows(now, days);
  const rows = (
    await run(
      `select step, course, audience, sum(count)::int as count, day >= $3::date as current
         from funnel_counts
        where day >= $1::date and day <= $2::date
        group by step, course, audience, day >= $3::date`,
      [w.prevFrom, w.to, w.from],
    )
  ).map((r) => ({ step: String(r.step), course: String(r.course), audience: String(r.audience), count: num(r.count), current: r.current === true || r.current === "t" }));
  return { from: w.from, to: w.to, ...funnelFrom(rows, course) };
}

export type FallbackLine = { feature: string; tier: string; calls: number; servedFirst: number; fellBack: number; rate: number | null };
export type ModelLine = { model: string; calls: number; servedFirst: number; fellBack: number };
export type FallbackReport = { from: string; to: string; all: FallbackLine; lines: FallbackLine[]; models: ModelLine[] };

const rateOf = (fellBack: number, calls: number) => (calls > 0 ? fellBack / calls : null);

/**
 * Per feature and tier: calls, how many the first model served, how many
 * fell back. A chain's later model serving is a fallback; `calls` is the sum.
 */
export function fallbackFrom(rows: readonly { feature: string; tier: string; model: string; calls: number; servedFirst: number; fellBack: number }[]): Omit<FallbackReport, "from" | "to"> {
  const lines = new Map<string, FallbackLine>();
  const models = new Map<string, ModelLine>();
  const all: FallbackLine = { feature: "all", tier: "all", calls: 0, servedFirst: 0, fellBack: 0, rate: null };
  for (const r of rows) {
    const key = `${r.feature}\u0000${r.tier}`;
    const line = lines.get(key) ?? { feature: r.feature, tier: r.tier, calls: 0, servedFirst: 0, fellBack: 0, rate: null };
    line.calls += r.calls;
    line.servedFirst += r.servedFirst;
    line.fellBack += r.fellBack;
    lines.set(key, line);
    const m = models.get(r.model) ?? { model: r.model, calls: 0, servedFirst: 0, fellBack: 0 };
    m.calls += r.calls;
    m.servedFirst += r.servedFirst;
    m.fellBack += r.fellBack;
    models.set(r.model, m);
    all.calls += r.calls;
    all.servedFirst += r.servedFirst;
    all.fellBack += r.fellBack;
  }
  for (const line of lines.values()) line.rate = rateOf(line.fellBack, line.calls);
  all.rate = rateOf(all.fellBack, all.calls);
  return {
    all,
    lines: [...lines.values()].sort((a, b) => b.calls - a.calls || a.feature.localeCompare(b.feature) || a.tier.localeCompare(b.tier)),
    models: [...models.values()].sort((a, b) => b.calls - a.calls || a.model.localeCompare(b.model)),
  };
}

export async function fallbackReport(run: Run, now: Date = new Date(), days = WINDOW_DAYS): Promise<FallbackReport> {
  const w = windows(now, days);
  const rows = (
    await run(
      `select feature, tier, model, sum(calls)::int as calls, sum(served_first)::int as served_first, sum(fell_back)::int as fell_back
         from ai_model_days
        where day >= $1::date and day <= $2::date
        group by feature, tier, model`,
      [w.from, w.to],
    )
  ).map((r) => ({ feature: String(r.feature), tier: String(r.tier), model: String(r.model), calls: num(r.calls), servedFirst: num(r.served_first), fellBack: num(r.fell_back) }));
  return { from: w.from, to: w.to, ...fallbackFrom(rows) };
}
