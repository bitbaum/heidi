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
 */
type Env = Record<string, string | undefined>;

export type PoolsOf = (actorId: string, env?: Env) => Promise<Pool[]>;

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
  return async (actorId) => {
    const org = await orgPoolOf(actorId, database);
    return org ? [org] : [];
  };
}

export const poolsFor: PoolsOf = (actorId, env) => poolsOn(db)(actorId, env);

/** The pools for a hold; null when they could not be read, which refuses the billed call. */
export async function poolsForHold(actorId: string, deps: { poolsOf?: PoolsOf; env?: Env }): Promise<Pool[] | null> {
  const of: PoolsOf = deps.poolsOf ?? (dbConfigured() ? poolsFor : async () => []);
  return of(actorId, deps.env ?? process.env).catch(() => null);
}
