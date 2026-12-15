import { randomUUID } from "node:crypto";
import type { Run } from "../../db/run.ts";
import type { Duty } from "../../kits/deadlines/deadlines.ts";
import { GOEHNER } from "../../kits/foundation/goehner.ts";
import { dueDay, readReport, type FinalReport } from "../../kits/foundation/report.ts";

/**
 * Heidi's foundation final reports (`foundation_reports`, `lib/kits/foundation`).
 * Francs, like the rest of Heidi's books. Each report with a project end
 * becomes a deadline: due six months after the end, as the funder's leaflet
 * says, and before a new application for the same holder.
 */

export type StoredReport = { id: string; report: FinalReport; updatedAt: Date };

export async function foundationReports(run: Run): Promise<StoredReport[]> {
  const rows = await run(`select id, body, updated_at from foundation_reports order by updated_at desc`, []);
  return rows.map((r) => ({ id: String(r.id), report: readReport(typeof r.body === "string" ? JSON.parse(r.body) : r.body), updatedAt: new Date(r.updated_at as string) }));
}

/** Saves a new report (no `id`) or a change to one; the report is read through `readReport` first. */
export async function saveFoundationReport(run: Run, raw: unknown, actorId: string, id?: string): Promise<string> {
  const report = readReport(raw);
  const until = /^\d{4}-\d{2}-\d{2}$/.test(report.until) ? report.until : null;
  if (id) {
    const rows = await run(`update foundation_reports set funder = $2, title = $3, until = $4, body = $5, updated_at = now() where id = $1 returning id`, [id, report.funder, report.title, until, JSON.stringify(report)]);
    if (rows.length) return id;
  }
  const fresh = randomUUID();
  await run(`insert into foundation_reports (id, funder, title, until, body, created_by) values ($1, $2, $3, $4, $5, $6)`, [fresh, report.funder, report.title, until, JSON.stringify(report), actorId]);
  return fresh;
}

export async function removeFoundationReport(run: Run, id: string): Promise<void> {
  await run(`delete from portal_sent where subject = $1`, [`grant:${id}`]);
  await run(`delete from foundation_reports where id = $1`, [id]);
}

/** Every report with a project end, as a deadline (`lib/kits/deadlines`). */
export function grantDuties(list: readonly StoredReport[]): Duty[] {
  const out: Duty[] = [];
  for (const { id, report } of list) {
    const due = dueDay(report);
    if (!due) continue;
    out.push({
      subject: `grant:${id}`,
      title: report.title || report.funder,
      kind: "grant",
      to: report.funder,
      rule: { kind: "once", on: due },
      missed: `${GOEHNER.funder}: «${GOEHNER.due}», «${GOEHNER.beforeNewApplication}».`,
      source: GOEHNER.source,
    });
  }
  return out;
}
