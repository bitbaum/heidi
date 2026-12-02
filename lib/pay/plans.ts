import { chfPrice, cardConfig, paymentsConfig, passDays } from "../config/payments.ts";
import { salesEnabled } from "../config/sales.ts";
import { dbConfigured } from "../db/index.ts";
import type { RailId } from "./service.ts";

/**
 * What /plans offers, decided from the deployment and nothing else.
 *
 * NO PRICE IS WRITTEN HERE OR IN ANY DICTIONARY. A period is offered when the
 * master switch is on (`HEIDI_SALES_ENABLED`), there is a database and some
 * rail can sell it; the number shown is the franc price the owner set
 * (`HEIDI_PASS_*_CHF`), or, where only a sats price exists, that. While
 * nothing is offered the page shows no price at all, and `on` is false.
 *
 * The pass is paid in Bitcoin (Lightning) where that rail is set up, else by
 * card; `rail` says which one the button starts.
 */
export type PeriodId = "month" | "year";
export type Price = { currency: "CHF" | "SAT"; /** Rappen for CHF, whole sats for SAT. */ amount: number };
export type PeriodOffer = { id: PeriodId; days: number; rail: RailId; price: Price };
export type PlansOffer = { on: false } | { on: true; periods: PeriodOffer[]; savingsPercent: number | null };

type Env = Record<string, string | undefined>;

/**
 * The year against twelve 30-day passes, in whole percent: how much cheaper
 * paying for 365 days at once is than twelve times the 30-day price. Null
 * unless both are priced in the same currency and the year really is cheaper.
 */
export function savingsPercent(month: Price | undefined, year: Price | undefined): number | null {
  if (!month || !year || month.currency !== year.currency || month.amount <= 0) return null;
  const percent = Math.round((1 - year.amount / (12 * month.amount)) * 100);
  return percent > 0 ? percent : null;
}

export function plansOffer(env: Env = process.env, db: boolean = dbConfigured()): PlansOffer {
  if (!db || !salesEnabled(env)) return { on: false };
  const bitcoin = paymentsConfig(env);
  const card = cardConfig(env);
  const periods: PeriodOffer[] = [];
  for (const id of ["month", "year"] as const) {
    const days = passDays(id) as number;
    const sats = bitcoin?.plans.find((p) => p.id === id);
    const francs = card?.plans.find((p) => p.id === id);
    const chf = chfPrice(id, env);
    if (sats) periods.push({ id, days, rail: "bitcoin", price: chf ? { currency: "CHF", amount: chf } : { currency: "SAT", amount: sats.price.amount } });
    else if (francs) periods.push({ id, days, rail: "card", price: { currency: "CHF", amount: francs.price.amount } });
  }
  if (!periods.length) return { on: false };
  return {
    on: true,
    periods,
    savingsPercent: savingsPercent(periods.find((p) => p.id === "month")?.price, periods.find((p) => p.id === "year")?.price),
  };
}
