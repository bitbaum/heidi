import { and, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import type { db } from "../../db/index.ts";
import { activityDays, orgMembers } from "../../db/schema.ts";
import { MIN_FOR_AVERAGE } from "./store.ts";

/**
 * THE TEAM'S WEEK: on how many days everybody practised, added up, against
 * one goal for all of them. Never a ranking and never a name: a table of who
 * practised how much would make learning a duty and break what people were
 * told when they joined. The sum shows only once three of them have
 * practised, so nobody's days can be read off it. Whoever runs the pilot
 * does not get it at all.
 */
export const DAYS_EACH = 2;

export type TeamWeek = { goal: number; /** Null while fewer than three have practised this week. */ days: number | null };

/** The Monday of `now`'s week, UTC, as `activity_days` counts its days. */
export function mondayOf(now: Date): string {
  const back = (now.getUTCDay() + 6) % 7;
  return new Date(now.getTime() - back * 86_400_000).toISOString().slice(0, 10);
}

/** Null for a team too small to stay a team in a sum. */
export function teamWeek(members: number, rows: readonly { actorId: string; days: number }[]): TeamWeek | null {
  if (members < MIN_FOR_AVERAGE) return null;
  const active = rows.filter((r) => r.days > 0);
  return { goal: members * DAYS_EACH, days: active.length < MIN_FOR_AVERAGE ? null : active.reduce((n, r) => n + r.days, 0) };
}

/** Only the organisation's courses count: what somebody learns for themselves is theirs. */
export async function readTeamWeek(database: typeof db, org: { id: string; courses: readonly string[] }, now = new Date()): Promise<TeamWeek | null> {
  const inTeam = and(eq(orgMembers.orgId, org.id), eq(orgMembers.role, "member"), isNull(orgMembers.leftAt));
  const [members, rows] = await Promise.all([
    database.select({ n: sql<number>`count(*)::int` }).from(orgMembers).where(inTeam),
    database
      .select({ actorId: activityDays.actorId, days: sql<number>`count(distinct ${activityDays.day})::int` })
      .from(activityDays)
      .innerJoin(orgMembers, and(eq(orgMembers.actorId, activityDays.actorId), inTeam))
      .where(and(gte(activityDays.day, mondayOf(now)), inArray(activityDays.course, [...org.courses])))
      .groupBy(activityDays.actorId),
  ]);
  return teamWeek(members[0]?.n ?? 0, rows);
}
