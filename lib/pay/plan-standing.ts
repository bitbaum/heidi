import { dbConfigured } from "../db/index.ts";
import { covers } from "./courses.ts";
import { TEAM_PLAN_ID, type PlanFacts } from "./plan-badge.ts";
import { plusStanding } from "./plus.ts";
import { entitlementOf } from "./store.ts";

/**
 * What the server knows of a person's plan: their `entitlements` row and
 * whether their subscription renews. Everything but the own key, which only
 * the browser holds (`plan-badge.ts` adds it). Never throws: a database that
 * cannot be read is a Free badge, not a broken menu.
 */
export async function planFactsOf(actorId: string | null | undefined): Promise<Omit<PlanFacts, "ownKey">> {
  const none = { planId: null, expiresAt: null, renews: false };
  if (!actorId || !dbConfigured()) return none;
  const [entitlement, standing] = await Promise.all([
    entitlementOf(actorId).catch(() => null),
    plusStanding(actorId).catch(() => null),
  ]);
  // AI07: a pass for another course is no plan here; the badge must agree with what is served.
  if (!entitlement || !covers({ courses: entitlement.courses })) return none;
  const org = entitlement.planId === TEAM_PLAN_ID ? await teamOf(actorId) : null;
  return { org, planId: entitlement.planId, expiresAt: entitlement.expiresAt, renews: standing?.standing.state === "renews" };
}

/** The organisation behind a seat, for its line under the plan's name. */
async function teamOf(actorId: string): Promise<string | null> {
  try {
    const { orgs } = await import("../domain/orgs/store.ts");
    return (await orgs.of(actorId))[0]?.name ?? null;
  } catch {
    return null;
  }
}
