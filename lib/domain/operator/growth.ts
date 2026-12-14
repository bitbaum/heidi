import type { Run } from "../../db/run.ts";
import { draftFor, posts, PROSPECTS } from "../../config/growth.ts";
import { eventsBySubject } from "../growth/store.ts";
import { growthToday, type GrowthToday } from "../growth/today.ts";

/** Heidi's prospects, drafts and posts, read against the log. Shared by the Overview and `/manage/growth`. */
export async function heidiGrowthToday(run: Run, now: Date, from: string): Promise<GrowthToday> {
  return growthToday({
    prospects: PROSPECTS,
    events: await eventsBySubject(run),
    now,
    draft: (prospect, step, name) => draftFor(prospect, step, { from, ...(name ? { name } : {}) }),
    posts: posts(),
  });
}
