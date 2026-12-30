import type { Run } from "../../db/run.ts";
import { dayOf } from "../spend/usage.ts";
import { appRun } from "./app-run.ts";
import type { Surface } from "./surfaces.ts";

export { SURFACES, browserSurface, surfaceForPath, type Surface } from "./surfaces.ts";

/**
 * WHO WAS ACTIVE, a day at a time (`activity_days`).
 *
 * The admin side counted a person as active only when they saved a chat
 * message, so a learner who signed up and only practised was invisible. One
 * row per signed-in person, UTC day and surface says they used Heidi that
 * day and where: enough for daily, weekly and monthly active people across
 * every surface, and for which surfaces bring people back.
 *
 * WHERE IT IS WRITTEN: only where a signed-in action already reaches the
 * server, so nothing new leaves the device for it. On-device practice reaches
 * the server only through the progress sync, which sends whole records on
 * every page load; `answeredToday` reads them, so a page view that answered
 * nothing is not a day of practice.
 *
 * NOT RECORDED: guests (no row at all), what was done, when in the day, how
 * long. Every answer given on the device (practice, situations, lessons, the
 * questions after a text, the warm-up) lands as `practice`, since the synced
 * record does not say which screen it came from. Reading a text without
 * answering and the listening page never reach the server, so they have no
 * surface (`docs/engineering/product-metrics.md`).
 *
 * Writing never fails or slows the request: one upsert, not awaited by the
 * caller, a failure logged and dropped.
 */

export interface SurfaceActivityRow {
  surface: string;
  people7d: number;
  people30d: number;
  days30d: number;
}

/** Aggregated signed-in learner activity per surface (counts only, never individuals). */
export async function surfaceActivitySummary(run: Run): Promise<SurfaceActivityRow[]> {
  const rows = await run(
    `select surface,
            count(distinct case when day >= current_date - 6 then actor_id end)::int as people_7d,
            count(distinct actor_id)::int as people_30d,
            count(*)::int as days_30d
       from activity_days
      where day >= current_date - 29
      group by surface
      order by people_7d desc, people_30d desc, surface asc`,
    [],
  );
  return rows.map((r) => ({
    surface: String(r.surface),
    people7d: Number(r.people_7d ?? 0),
    people30d: Number(r.people_30d ?? 0),
    days30d: Number(r.days_30d ?? 0),
  }));
}

/**
 * How long a row is kept: a year and a month, so a month can be compared
 * with the same month a year before. Past that a per-person day log answers
 * nothing the totals do not, and is only a record of somebody's habits.
 */
export const ACTIVITY_KEEP_DAYS = 400;

/**
 * Whether a synced answer record holds an answer given on `now`'s UTC day.
 * `stats` is the decoded record (`practice/stats.ts`): subject → `{ at }`,
 * the epoch ms of its last answer. Anything else reads as no.
 */
export function answeredToday(stats: unknown, now: Date): boolean {
  if (!stats || typeof stats !== "object") return false;
  const today = dayOf(now);
  for (const item of Object.values(stats as Record<string, unknown>)) {
    const at = (item as { at?: unknown } | null)?.at;
    if (typeof at === "number" && Number.isFinite(at) && dayOf(new Date(at)) === today) return true;
  }
  return false;
}

const UPSERT = `insert into activity_days (day, actor_id, surface, course) values ($1, $2, $3, $4) on conflict do nothing`;
const SWEEP = `delete from activity_days where day < ($1::date - $2::int)`;

/** The first write of each UTC day in this process also removes what is past keeping. */
let sweptOn: string | null = null;

export type ActivityDeps = { run?: Run; now?: Date };

/** Write one person's day on one surface. Never throws. */
export async function recordActivity(actorId: string | null | undefined, surface: Surface, course: string, deps: ActivityDeps = {}): Promise<void> {
  if (!actorId) return;
  try {
    const run = deps.run ?? (await appRun());
    if (!run) return;
    const day = dayOf(deps.now ?? new Date());
    await run(UPSERT, [day, actorId, surface, course]);
    if (sweptOn !== day) {
      sweptOn = day;
      await run(SWEEP, [day, ACTIVITY_KEEP_DAYS]);
    }
  } catch (error) {
    console.error("[heidi/activity] a day could not be written", { surface, error: (error as Error).name });
  }
}

/** Fire and forget, for a route: the answer never waits for it. */
export function noteActivity(actorId: string | null | undefined, surface: Surface, course: string): void {
  void recordActivity(actorId, surface, course);
}
