import type { Run } from "../../db/run.ts";
import type { CheckForm } from "./forms.ts";

/** One form sat, as kept (`checks` table): the score, never the answers. */
export type CheckScore = { domain: string; form: CheckForm; score: number; total: number; takenAt: string };

export async function saveCheck(run: Run, row: { actorId: string; course: string; domain: string; form: CheckForm; score: number; total: number }, at = new Date()): Promise<void> {
  await run(`insert into checks (actor_id, course, domain, form, score, total, taken_at) values ($1, $2, $3, $4, $5, $6, $7)`, [
    row.actorId,
    row.course,
    row.domain,
    row.form,
    row.score,
    row.total,
    at.toISOString(),
  ]);
}

const toScore = (r: Record<string, unknown>): CheckScore => ({
  domain: String(r.domain),
  form: String(r.form) as CheckForm,
  score: Number(r.score),
  total: Number(r.total),
  takenAt: new Date(String(r.taken_at)).toISOString(),
});

/**
 * The FIRST sitting of each form counts. A second «before» after seeing the
 * answers is not a before any more, and a best-of-three «after» is not a
 * measurement; so a form sat twice keeps the first score, and the page says
 * so instead of offering it again.
 */
export async function checksOf(run: Run, course: string, actorIds: readonly string[], domain?: string): Promise<Map<string, CheckScore[]>> {
  if (actorIds.length === 0) return new Map();
  const rows = await run(
    `select distinct on (actor_id, domain, form) actor_id, domain, form, score, total, taken_at
       from checks where course = $1 and actor_id = any($2) ${domain ? "and domain = $3" : ""}
       order by actor_id, domain, form, taken_at asc`,
    domain ? [course, [...actorIds], domain] : [course, [...actorIds]],
  );
  const out = new Map<string, CheckScore[]>();
  for (const r of rows) out.set(String(r.actor_id), [...(out.get(String(r.actor_id)) ?? []), toScore(r)]);
  return out;
}
