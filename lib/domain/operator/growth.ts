import type { Run } from "../../db/run.ts";
import { crmFocus, draftFor, posts, PROSPECTS, prospectFromUnit } from "../../config/growth.ts";
import { market } from "../../kits/crm/market.ts";
import { accountsIn, contactsByAccount } from "../growth/accounts.ts";
import type { Prospect } from "../growth/pipeline.ts";
import { eventsBySubject } from "../growth/store.ts";
import { growthToday, type GrowthToday } from "../growth/today.ts";

/**
 * Everyone Heidi writes to: the prospects researched by hand
 * (`config/growth.ts`) and every market unit someone chose to work on
 * (`/manage/growth/market`). If the market tables are not there yet, the
 * hand-made list still works.
 */
export async function heidiProspects(run: Run): Promise<Prospect[]> {
  const [accounts, people] = await Promise.all([accountsIn(run).catch(() => []), contactsByAccount(run).catch(() => new Map())]);
  const working = market(accounts, crmFocus).filter((u) => u.status === "working");
  return [
    ...PROSPECTS,
    ...working.map((u, i) => prospectFromUnit(u, [u.key, ...u.sites.map((s) => s.key)].flatMap((k) => people.get(k) ?? []), 100 + i)),
  ];
}

/** Heidi's prospects, drafts and posts, read against the log. Shared by the Overview and `/manage/growth`. */
export async function heidiGrowthToday(run: Run, now: Date, from: string): Promise<GrowthToday> {
  return growthToday({
    prospects: await heidiProspects(run),
    events: await eventsBySubject(run),
    now,
    draft: (prospect, step, name) => draftFor(prospect, step, { from, ...(name ? { name } : {}) }),
    posts: posts(),
  });
}
