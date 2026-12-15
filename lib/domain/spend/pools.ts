import { and, asc, eq, isNotNull, isNull } from "drizzle-orm";
import { db, dbConfigured } from "../../db/index.ts";
import { organisations, orgMembers } from "../../db/schema.ts";
import type { Pool } from "./meter.ts";

/**
 * THE SHARED POOLS A PERSON'S HOLD MUST ALSO FIT IN (`meter.ts` `Pool`).
 *
 * ORGANISATION (AI07): an organisation whose admin set a cap
 * (`organisations.monthly_cap_micro`) holds every member's billed model calls
 * against it, all members together, while they are in it. A person in more
 * than one capped organisation is held against the first by name; one row
 * names one organisation.
 *
 * GLOBAL (AI05): `HEIDI_SPEND_GLOBAL_CAP_CHF`, the most every account's
 * billed model calls together may cost Heidi in any thirty days. The
 * per-person caps stay constants (`config/spend.ts`: a cap an environment
 * variable could RAISE is a cap nobody decided); this one can only LOWER
 * what Heidi spends in total, which is the owner's budget, not a price.
 * Unset, empty or not a positive number: no global pool. 0 is a real cap:
 * no billed call at all, every paying person served on the free route.
 */
type Env = Record<string, string | undefined>;

export type PoolsOf = (actorId: string, env?: Env) => Promise<Pool[]>;

export const GLOBAL_CAP_ENV = "HEIDI_SPEND_GLOBAL_CAP_CHF";

/** The owner's global pool, from the environment; null when none is set. */
export function globalPoolOf(env: Env = process.env): Pool | null {
  const raw = env[GLOBAL_CAP_ENV]?.trim();
  if (!raw) return null;
  const francs = Number(raw);
  if (!Number.isFinite(francs) || francs < 0) return null;
  return { kind: "global", cap: Math.floor(francs * 1_000_000) };
}

/** The capped organisation this person is in, if any, on a given database. */
export async function orgPoolOf(actorId: string, database: typeof db = db): Promise<Pool | null> {
  const [row] = await database
    .select({ orgId: organisations.id, cap: organisations.monthlyCapMicro })
    .from(orgMembers)
    .innerJoin(organisations, eq(organisations.id, orgMembers.orgId))
    .where(and(eq(orgMembers.actorId, actorId), isNull(orgMembers.leftAt), isNotNull(organisations.monthlyCapMicro)))
    .orderBy(asc(organisations.name))
    .limit(1);
  return row && row.cap !== null ? { kind: "org", orgId: row.orgId, cap: row.cap } : null;
}

/** Every pool for this person. A pool that cannot be read is a cap of 0: the meter refuses rather than overspend. */
export function poolsOn(database: typeof db): PoolsOf {
  return async (actorId, env = process.env) => {
    const org = await orgPoolOf(actorId, database);
    const global = globalPoolOf(env);
    return [...(org ? [org] : []), ...(global ? [global] : [])];
  };
}

export const poolsFor: PoolsOf = (actorId, env) => poolsOn(db)(actorId, env);

/** The pools for a hold; null when they could not be read, which refuses the billed call. */
export async function poolsForHold(actorId: string, deps: { poolsOf?: PoolsOf; env?: Env }): Promise<Pool[] | null> {
  // Without a database the organisation cannot be read, but the global cap still holds.
  const globalOnly: PoolsOf = async (...args) => {
    const g = globalPoolOf(args[1]);
    return g ? [g] : [];
  };
  const of: PoolsOf = deps.poolsOf ?? (dbConfigured() ? poolsFor : globalOnly);
  return of(actorId, deps.env ?? process.env).catch(() => null);
}
