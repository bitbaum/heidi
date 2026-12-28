import type { Run } from "../../db/run.ts";

/**
 * HOW PILOTS GO, for the owner, as the steps a customer takes: asked, opened,
 * somebody joined, the team's first number (three first checks), the result
 * (three second checks), wants to go on.
 *
 * THE ONE TO WATCH is the first number and how fast it comes: it is the
 * first moment the pilot shows the lead something about their own team, and
 * everything after it depends on it.
 */
export type PilotFunnel = { asked: number; opened: number; joined: number; number: number; result: number; goOn: number; /** Half of the teams had their first number within this many days of opening; null before there is one. */ daysToNumber: number | null };

const ROWS = `
  select o.id, (select min(joined_at) from org_members m where m.org_id = o.id and m.role = 'admin') as opened,
    exists (select 1 from org_members m where m.org_id = o.id and m.role = 'member') as joined,
    exists (select 1 from org_messages g where g.org_id = o.id and g.kind = 'go-on') as go_on,
    (select t.at from (select min(c.taken_at) as at from checks c join org_members m on m.actor_id = c.actor_id and m.org_id = o.id and m.role = 'member' where c.domain = o.sector and c.kind = 'read' and c.form = 'before' group by c.actor_id order by 1 offset 2 limit 1) t) as number,
    (select t.at from (select min(c.taken_at) as at from checks c join org_members m on m.actor_id = c.actor_id and m.org_id = o.id and m.role = 'member' where c.domain = o.sector and c.kind = 'read' and c.form = 'after' group by c.actor_id order by 1 offset 2 limit 1) t) as result
  from organisations o where o.request_id is not null`;

export async function pilotFunnel(run: Run): Promise<PilotFunnel> {
  const [[asked], rows] = await Promise.all([run(`select count(*)::int as n from org_requests`, []), run(ROWS, [])]);
  const has = (key: string) => rows.filter((r) => Boolean(r[key])).length;
  const ms = (value: unknown) => new Date(value instanceof Date ? value : String(value)).getTime();
  const days = rows.filter((r) => r.opened && r.number).map((r) => Math.max(0, (ms(r.number) - ms(r.opened)) / 86_400_000)).sort((a, b) => a - b);
  const middle = days.length ? days[Math.floor((days.length - 1) / 2)]! : null;
  // An account that is deleted takes its request along: never fewer asked than opened.
  return { asked: Math.max(Number(asked?.n ?? 0), rows.length), opened: has("opened"), joined: has("joined"), number: has("number"), result: has("result"), goOn: has("go_on"), daysToNumber: middle === null ? null : Math.ceil(middle) };
}
