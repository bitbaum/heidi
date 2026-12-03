import { isActive, type Entitlement } from "@bitbaum/paykit/checkout";
import { dbConfigured } from "../db/index.ts";
import { entitlementOf } from "./store.ts";

/**
 * WHAT A PERSON HAS: free, Plus or Max. The one answer every allowance,
 * route and cadence reads (`lib/config/caps.ts` `capsFor`, the model chain's
 * `chainFor`, the Rückblick's `reviewEveryDays`).
 *
 * It is read from ONE row, the person's `entitlements` row, whatever put it
 * there: a Heidi Plus or Max subscription (`lib/pay/plus.ts` keeps the row's
 * plan at the subscription's), a one-time pass paid in Bitcoin or francs, or
 * a code the owner issued. A subscription record knows its tier through its
 * plan id (`plus-month`, `max-year`, …); every other plan id is the one-time
 * Heidi Pass, which gives what Plus gives.
 *
 * Asking "does this person hold a pass" is asking whether this is not
 * `free` (`hasPass` in `service.ts` is exactly that).
 */
export type Tier = "free" | "plus" | "max";
export const TIERS: readonly Tier[] = ["free", "plus", "max"];

/** The tier a plan id gives while it runs. A Max plan is Max; everything else that is held is Plus. */
export function tierOfPlan(planId: string | null | undefined): Exclude<Tier, "free"> {
  return typeof planId === "string" && planId.startsWith("max-") ? "max" : "plus";
}

/** The tier an entitlement row gives now: none, or one that has run out, is free. */
export function tierOfEntitlement(entitlement: Entitlement | null | undefined, now: Date = new Date()): Tier {
  return entitlement && isActive(entitlement, now) ? tierOfPlan(entitlement.planId) : "free";
}

export const isTier = (value: unknown): value is Tier => value === "free" || value === "plus" || value === "max";

/** Somebody who holds Plus or Max, until when, and which. */
export type Holder = { actorId: string; expiresAt: Date; tier: Exclude<Tier, "free"> };

/** What this person holds now, or null for free. Reads the database once; never throws. */
export async function holderOf(actorId: string | null | undefined, now: Date = new Date()): Promise<Holder | null> {
  if (!actorId || !dbConfigured()) return null;
  const entitlement = await entitlementOf(actorId).catch(() => null);
  const tier = tierOfEntitlement(entitlement, now);
  return entitlement && tier !== "free" ? { actorId, expiresAt: new Date(entitlement.expiresAt), tier } : null;
}

/** The tier of this person now. */
export async function tierOf(actorId: string | null | undefined, now: Date = new Date()): Promise<Tier> {
  return (await holderOf(actorId, now))?.tier ?? "free";
}
