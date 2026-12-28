import type { Run } from "../../db/run.ts";
import type { GrowthEvent } from "@bitbaum/adminkit/growth";

/**
 * The growth log (`growth_events`): one row per thing that happened, never
 * updated. See `pipeline.ts` for why state is a fold over it.
 *
 * Only the back office writes here, and only through `record`, which checks
 * the shape: the subject names what it is about, the kind is one of the
 * known kinds, and the data is a small flat object of strings and numbers.
 */

const KINDS: ReadonlySet<GrowthEvent["kind"]> = new Set(["address", "sent", "called", "replied", "meeting", "pilot", "customer", "snoozed", "closed", "reopened", "posted"]);
const SUBJECT = /^(prospect|post):[a-z0-9:._-]{1,120}$/;
const MAX_VALUE = 6000;

export function isGrowthKind(kind: unknown): kind is GrowthEvent["kind"] {
  return typeof kind === "string" && KINDS.has(kind as GrowthEvent["kind"]);
}

export async function record(run: Run, event: GrowthEvent, actorId: string | null): Promise<void> {
  if (!SUBJECT.test(event.subject)) throw new Error("growth: bad subject");
  if (!isGrowthKind(event.kind)) throw new Error("growth: bad kind");
  const data: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(event.data ?? {})) {
    if (!/^[a-z][a-zA-Z]{0,30}$/.test(key)) continue;
    if (typeof value === "number" && Number.isFinite(value)) data[key] = value;
    else if (typeof value === "string") data[key] = value.slice(0, MAX_VALUE);
  }
  await run(`insert into growth_events (subject, kind, at, actor_id, data) values ($1, $2, $3, $4, $5)`, [
    event.subject,
    event.kind,
    event.at,
    actorId,
    JSON.stringify(data),
  ]);
}

/** Every event, oldest first, grouped by subject. The log is small: one row per human action. */
export async function eventsBySubject(run: Run): Promise<Map<string, GrowthEvent[]>> {
  const rows = await run(`select subject, kind, at, data from growth_events order by at, id`, []);
  const bySubject = new Map<string, GrowthEvent[]>();
  for (const r of rows) {
    const kind = String(r.kind);
    if (!isGrowthKind(kind)) continue;
    const raw = typeof r.data === "string" ? JSON.parse(r.data) : r.data;
    const event: GrowthEvent = { subject: String(r.subject), kind, at: new Date(String(r.at)).toISOString(), ...(raw && Object.keys(raw).length > 0 ? { data: raw } : {}) };
    bySubject.set(event.subject, [...(bySubject.get(event.subject) ?? []), event]);
  }
  return bySubject;
}
