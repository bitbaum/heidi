import type { Run } from "../../db/run.ts";
import type { Note } from "./talk.ts";
import type { LeadStageId } from "./journey.ts";

/**
 * WHAT HAPPENED IN A PILOT, for the owner: one line per day and kind, from
 * the request to the wish to go on. Counts, never who sat which check or how
 * they did: the join page promises that, and it holds for the owner's screen.
 */
export type StoryKind = "asked" | "opened" | "started" | "joined" | "first" | "second" | Note["kind"];
export type StoryLine = { at: string; kind: StoryKind; n: number; text?: string };

export async function pilotStory(run: Run, orgId: string, notes: readonly Note[]): Promise<StoryLine[]> {
  const [org] = await run(`select o.created_at, r.created_at as asked_at from organisations o left join org_requests r on r.id = o.request_id where o.id = $1`, [orgId]);
  if (!org) return [];
  const members = await run(`select role, joined_at from org_members where org_id = $1`, [orgId]);
  // The first sitting of each form, by the people in it now: only that one counts.
  const sat = await run(
    `select c.form, min(c.taken_at) as at from checks c join org_members m on m.actor_id = c.actor_id and m.org_id = $1 and m.role = 'member' and m.left_at is null
     join organisations o on o.id = m.org_id where c.domain = o.sector and c.kind = 'read' group by c.actor_id, c.form`,
    [orgId],
  );
  const events: StoryLine[] = [
    ...(org.asked_at ? [{ at: iso(org.asked_at), kind: "asked" as const, n: 1 }] : []),
    { at: iso(org.created_at), kind: "opened", n: 1 },
    ...members.map((m) => ({ at: iso(m.joined_at), kind: m.role === "admin" ? ("started" as const) : ("joined" as const), n: 1 })),
    ...sat.map((s) => ({ at: iso(s.at), kind: s.form === "after" ? ("second" as const) : ("first" as const), n: 1 })),
    ...notes.map((n) => ({ at: n.at, kind: n.kind, n: 1, text: n.body })),
  ];
  return byDay(events);
}

const iso = (value: unknown) => new Date(value instanceof Date ? value : String(value)).toISOString();

/** Several people on one day are one line; what somebody wrote stays its own. Oldest first. */
export function byDay(events: readonly StoryLine[]): StoryLine[] {
  const out: StoryLine[] = [];
  for (const e of [...events].sort((a, b) => a.at.localeCompare(b.at))) {
    const same = e.text === undefined ? out.find((o) => o.kind === e.kind && o.text === undefined && o.at.slice(0, 10) === e.at.slice(0, 10)) : undefined;
    if (same) same.n += e.n;
    else out.push({ ...e });
  }
  return out;
}

/** After this long without the next thing happening, a person helps more than another mail. */
export const STUCK_DAYS = 5;

/** Why a pilot needs the owner although nobody wrote: the link was never opened, or nobody came. */
export function stuck(input: { claimedAt: string | null; openedAt: string; stage: LeadStageId; stopped: boolean; fromRequest: boolean }, now = new Date()): "unopened" | "nobody" | null {
  if (input.stopped || !input.fromRequest) return null;
  const days = (at: string) => (now.getTime() - Date.parse(at)) / 86_400_000;
  if (!input.claimedAt) return days(input.openedAt) >= STUCK_DAYS ? "unopened" : null;
  return input.stage === "invite" && days(input.claimedAt) >= STUCK_DAYS ? "nobody" : null;
}
