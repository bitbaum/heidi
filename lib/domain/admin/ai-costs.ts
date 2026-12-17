import type { Run } from "../../db/run.ts";
import { allowanceTable, AI_FEATURES, teaserCeiling, type AiFeature, type Allowance, type Audience, type TeaserCeiling } from "../../config/ai-allowances.ts";
import { costByFeature, costPerPayingUser, teaserCost, teaserCostPerSignup, type DayRange, type FeatureCost, type Money, type PayingCost, type PerHead } from "../spend/cac.ts";

/**
 * THE AI COSTS SCREEN (`/manage/money/ai`), as `docs/engineering/ai-costs.md`
 * asks: today's teaser spending against the ceiling, the AI side of what a
 * sign-up and a paying person cost in a month, the month's use per feature,
 * and the allowances with the setting behind each number. Reads only; no
 * model is asked.
 */

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** `2026-12` as a range of whole UTC days, December 1st to January 1st. Anything else: the month of `now`. */
export function monthRange(month: string | undefined, now: Date): DayRange & { month: string } {
  const m = month && MONTH.test(month) ? month : now.toISOString().slice(0, 7);
  const [y, mo] = m.split("-").map(Number) as [number, number];
  const next = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;
  return { month: m, from: `${m}-01`, to: `${next}-01` };
}

/** The month before or after `2026-12`. */
export function shiftMonth(month: string, by: -1 | 1): string {
  const [y, mo] = month.split("-").map(Number) as [number, number];
  const d = new Date(Date.UTC(y, mo - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}

/** Today, as the ceiling counts it: the UTC day. */
export function todayRange(now: Date): DayRange {
  const from = now.toISOString().slice(0, 10);
  const to = new Date(Date.parse(`${from}T00:00:00.000Z`) + 86_400_000).toISOString().slice(0, 10);
  return { from, to };
}

/**
 * The environment variable that sets one audience's number for one feature
 * (`ai-allowances.ts`, `caps.ts`); null where no number is counted. Chat,
 * speaking and reading share one daily count for accounts, and a plan's
 * number never falls below the tier under it.
 */
export function allowanceSetting(feature: AiFeature, audience: Audience): string | null {
  if (audience === "guest") return feature === "chat" ? "HEIDI_GUEST_TURNS" : `HEIDI_GUEST_${feature.toUpperCase()}`;
  const shared = feature === "chat" || feature === "speaking" || feature === "reading";
  // Free voice is a fixed 0: server voice is for plans only.
  if (audience === "free") return shared ? "HEIDI_CAP_FREE_DAILY" : feature === "dictation" ? "HEIDI_CAP_FREE_DICTATION_DAILY" : null;
  const prefix = audience === "plus" ? "HEIDI_CAP_PASS" : "HEIDI_CAP_MAX";
  if (shared) return `${prefix}_DAILY`;
  if (feature === "dictation") return `${prefix}_DICTATION`;
  if (feature === "voice") return `${prefix}_VOICE_SECONDS`;
  return null;
}

export type AiCostReport = {
  month: string;
  today: { spent: Money; ceiling: TeaserCeiling; paused: boolean };
  perSignup: PerHead;
  paying: PayingCost;
  byFeature: FeatureCost[];
  allowances: Record<AiFeature, Record<Audience, Allowance>>;
};

export type AiCostDeps = { ceilingReached?: () => Promise<boolean>; env?: Record<string, string | undefined> };

/** Everything the screen shows, for one month. Throws when `ai_usage` cannot be read; the page says so. */
export async function aiCostReport(run: Run, month: string | undefined, now: Date, deps: AiCostDeps = {}): Promise<AiCostReport> {
  const range = monthRange(month, now);
  const env = deps.env ?? process.env;
  const paused = deps.ceilingReached ?? (async () => (await import("../spend/teaser.ts")).ceilingReached());
  const [spent, perSignup, paying, byFeature, isPaused] = await Promise.all([
    teaserCost(run, todayRange(now)),
    teaserCostPerSignup(run, range),
    costPerPayingUser(run, range),
    costByFeature(run, range),
    paused().catch(() => false),
  ]);
  return { month: range.month, today: { spent, ceiling: teaserCeiling(env), paused: isPaused }, perSignup, paying, byFeature, allowances: allowanceTable(env) };
}

/** Millionths of a franc as francs: two decimals, more only for amounts under a rappen, so a tiny cost never reads as 0.00. */
export function francs(micro: number, tag: string): string {
  const chf = micro / 1_000_000;
  const digits = chf !== 0 && Math.abs(chf) < 0.01 ? 4 : 2;
  return new Intl.NumberFormat(tag, { style: "currency", currency: "CHF", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(chf);
}

export { AI_FEATURES };
