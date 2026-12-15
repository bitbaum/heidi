import { eq } from "drizzle-orm";
import type { Entitlement } from "@bitbaum/paykit/checkout";
import { db } from "../db/index.ts";
import { entitlementGrants, entitlements } from "../db/schema.ts";
import { ACTIVE_COURSE } from "../course/registry.ts";
import { coveredCourses, withCourses } from "./courses.ts";

/**
 * DAYS GIVEN, NOT BOUGHT: a code redeemed, a gift redeemed, an invite reward,
 * a seat taken in an organisation (`lib/domain/orgs/store.ts`).
 * One function for all three, so they add up the same way.
 *
 * THE RULE: A GRANT MOVES THE END LATER BY ITS DAYS AND NEVER LOWERS THE PLAN.
 *
 *   - somebody who holds a pass that has not run out keeps the plan they
 *     hold, whatever it is; only its end moves. A Max subscriber who redeems
 *     a gift is still on Max the next minute.
 *   - somebody who holds nothing (or whose pass has run out) gets the grant's
 *     own plan, which gives what Plus gives (`tierOfPlan`).
 *
 * THE BUG THIS REPLACES. `codes.redeem` went through paykit's
 * `extendEntitlement` with the plan `code`, which writes the NEW plan's id
 * over the row: a Max holder who redeemed an organisation's code became a
 * Plus holder until their next invoice. Nothing here writes `code`.
 *
 * ONCE. Each grant is a row in `entitlement_grants`, unique by person, source
 * and `ref`; a second attempt with the same three inserts nothing and moves
 * nothing.
 */
export type GrantSource = "code" | "gift" | "invite" | "org";

/** The plan a grant writes where the person holds nothing. None starts with `max-`: each gives what Plus gives. */
export const GRANT_PLAN: Record<GrantSource, string> = { code: "org-code", gift: "gift", invite: "invite", org: "org-seat" };

const DAY_MS = 24 * 60 * 60_000;

type Held = { planId: string; expiresAt: Date } | null | undefined;

/** The pass after `days` more: from its end while it runs, from now once it has run out; the plan kept while it runs. */
export function granted(current: Held, source: GrantSource, days: number, now: Date): { planId: string; expiresAt: Date } {
  const running = Boolean(current && current.expiresAt.getTime() > now.getTime());
  const from = running ? current!.expiresAt.getTime() : now.getTime();
  return { planId: running ? current!.planId : GRANT_PLAN[source], expiresAt: new Date(from + days * DAY_MS) };
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Inside the caller's transaction: record the grant, and if it was not
 * recorded before, move the person's pass. Returns the pass after, or null
 * when this grant had already been made.
 */
export async function grantDays(
  tx: Tx,
  input: { actorId: string; source: GrantSource; ref: string; days: number; courses?: readonly string[] },
  now: Date = new Date(),
): Promise<(Entitlement & { courses: string[] }) | null> {
  // AI07: a grant names its courses. Without a list, the course of the deployment that gave it, and no other.
  const added = input.courses?.length ? [...input.courses] : [ACTIVE_COURSE.id];
  const [fresh] = await tx
    .insert(entitlementGrants)
    .values({ actorId: input.actorId, source: input.source, ref: input.ref, days: input.days, courses: added, createdAt: now })
    .onConflictDoNothing()
    .returning({ id: entitlementGrants.id });
  if (!fresh) return null;
  // Locked before it is read, so a grant and a payment by the same person add up instead of overwriting.
  const [current] = await tx.select().from(entitlements).where(eq(entitlements.actorId, input.actorId)).for("update");
  const next = granted(current, input.source, input.days, now);
  const running = Boolean(current && current.expiresAt.getTime() > now.getTime());
  const courses = withCourses(running ? coveredCourses(current) : [], added);
  await tx
    .insert(entitlements)
    .values({ actorId: input.actorId, planId: next.planId, expiresAt: next.expiresAt, course: added[0]!, courses })
    .onConflictDoUpdate({ target: entitlements.actorId, set: { planId: next.planId, expiresAt: next.expiresAt, courses, updatedAt: now } });
  return { planId: next.planId, expiresAt: next.expiresAt.toISOString(), courses };
}
