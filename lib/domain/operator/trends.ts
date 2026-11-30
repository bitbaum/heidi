import type { Run } from "../../db/run.ts";
import type { Trend } from "../admin/actions.ts";

/**
 * The four numbers that say how Heidi is going: the last seven days against
 * the seven before. Rolling days, not calendar weeks, so Monday morning does
 * not read as a collapse. Each one is something a person did; counts of
 * pages and clicks stay on the pages that chart them.
 *
 * `key` is looked up in the back office's words (`operator/words.ts`).
 */
export type HeidiTrend = Omit<Trend, "label"> & { key: "visitors" | "chatted" | "accounts" | "requests" };

export async function weekTrends(run: Run, now: Date): Promise<HeidiTrend[]> {
  const at = now.toISOString();
  const two = async (sql: string): Promise<{ now: number; before: number }> => {
    const [row] = await run(sql, [at]);
    return { now: Number(row?.now ?? 0), before: Number(row?.before ?? 0) };
  };
  const span = (column: string) =>
    `filter (where ${column} > $1::timestamptz - interval '7 days') as now, count(*) filter (where ${column} <= $1::timestamptz - interval '7 days') as before`;
  const [visitors, chatted, accounts, requests] = await Promise.all([
    // The home page opened: an anonymous daily total, so this counts visits, not people.
    two(`select coalesce(sum(count) filter (where day > ($1::timestamptz - interval '7 days')::date), 0)::int as now,
                coalesce(sum(count) filter (where day <= ($1::timestamptz - interval '7 days')::date), 0)::int as before
           from usage_counts where key = 'go:home:view' and day > ($1::timestamptz - interval '14 days')::date`),
    two(`select count(distinct author_id) filter (where created_at > $1::timestamptz - interval '7 days')::int as now,
                count(distinct author_id) filter (where created_at <= $1::timestamptz - interval '7 days')::int as before
           from conversation_messages where author_id <> 'heidi' and created_at > $1::timestamptz - interval '14 days'`),
    two(`select count(*) ${span("created_at")} from users where created_at > $1::timestamptz - interval '14 days'`),
    two(`select count(*) ${span("created_at")} from org_requests where created_at > $1::timestamptz - interval '14 days'`),
  ]);
  return [
    { key: "visitors", ...visitors },
    { key: "chatted", ...chatted },
    { key: "accounts", ...accounts },
    { key: "requests", ...requests },
  ];
}
