import type { FunnelStep } from "../metrics/funnel.ts";
import type { FallbackLine, FunnelRow } from "./product-metrics.ts";

/**
 * WHEN THE PRODUCT'S COUNTS SHOULD REACH THE INBOX (`operator/provide.ts`).
 *
 * Two alarms, each comparing the last `ALARM_DAYS` with the same days before,
 * so a break shows within a week instead of being smoothed into a month:
 *
 *   funnel drop     a step reached per 100 of the step before fell to at most
 *                   `DROP_SHARE` of what it was, and by at least `DROP_POINTS`
 *   fallback rise   the share of model calls the first model did not serve is
 *                   at least `FALLBACK_RATE` and rose by `FALLBACK_RISE`
 *                   (or there was nothing to compare with)
 *
 * Both need volume (`MIN_BASE` events of the step before in both weeks,
 * `MIN_CALLS` model calls): a handful of visitors moves any ratio. The
 * thresholds are a first judgment, not measured: they are here, named, to be
 * tuned once there are weeks of counts to look at.
 */

export const ALARM_DAYS = 7;
export const MIN_BASE = 20;
export const DROP_SHARE = 0.7;
export const DROP_POINTS = 10;
export const MIN_CALLS = 50;
export const FALLBACK_RATE = 0.2;
export const FALLBACK_RISE = 0.1;
/** From this share on, the alarm is `now`: half the calls get a later model. */
export const FALLBACK_URGENT = 0.5;

export type FunnelDrop = { step: FunnelStep; from: FunnelStep; per100: number; before: number };

/** The step whose share of the step before fell the most, if one fell enough. */
export function funnelDrop(rows: readonly FunnelRow[]): FunnelDrop | null {
  let worst: FunnelDrop | null = null;
  let worstShare = Infinity;
  rows.forEach((row, i) => {
    const prev = rows[i - 1];
    if (!prev || prev.count < MIN_BASE || prev.before < MIN_BASE) return;
    const now = Math.round((row.count / prev.count) * 100);
    const before = Math.round((row.before / prev.before) * 100);
    if (before <= 0) return;
    const share = now / before;
    if (share > DROP_SHARE || before - now < DROP_POINTS || share >= worstShare) return;
    worst = { step: row.step, from: prev.step, per100: now, before };
    worstShare = share;
  });
  return worst;
}

export type FallbackRise = { rate: number; before: number | null; calls: number; urgent: boolean };

/** The first model is failing more often than it did, on enough calls to say so. */
export function fallbackRise(now: FallbackLine, before: FallbackLine): FallbackRise | null {
  if (now.calls < MIN_CALLS || now.rate === null || now.rate < FALLBACK_RATE) return null;
  const prior = before.calls >= MIN_CALLS ? before.rate : null;
  if (prior !== null && now.rate - prior < FALLBACK_RISE) return null;
  return { rate: now.rate, before: prior, calls: now.calls, urgent: now.rate >= FALLBACK_URGENT };
}
