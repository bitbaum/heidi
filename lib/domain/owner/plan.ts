import { randomUUID } from "node:crypto";
import type { Run } from "../../db/run.ts";
import { isMonth, PLAN_FIGURES, type PlanFigure, type PlanLine } from "@bitbaum/adminkit/metrics";

/**
 * THE OWNER'S PLAN (`plan_lines`, `/manage/money/plan`), read in the order it
 * was entered so a later line wins (`@bitbaum/adminkit/metrics, plan.ts`). Francs only,
 * like the rest of Heidi's books.
 */

export async function planLines(run: Run): Promise<(PlanLine & { createdAt: Date })[]> {
  const rows = await run(`select id, figure, amount, from_month, until_month, created_at from plan_lines where currency = 'CHF' order by created_at, id`, []);
  return rows
    .filter((r) => PLAN_FIGURES.includes(r.figure as PlanFigure))
    .map((r) => ({
      id: String(r.id),
      figure: r.figure as PlanFigure,
      amount: Number(r.amount),
      from: String(r.from_month),
      until: r.until_month ? String(r.until_month) : null,
      createdAt: new Date(r.created_at as string),
    }));
}

/**
 * An id that sorts in the order lines were added. The list is read
 * `order by created_at, id`, and two lines added in the same instant tied on
 * the clock and fell back to the random id: «kept in the order entered» then
 * held only by luck (CI, heidi#528, 2026-12-16). Time, then a counter, then
 * the random part, so ids stay unique across servers.
 */
let added = 0;
function orderedId(): string {
  added = (added + 1) % 1_000_000;
  return `${Date.now().toString(36).padStart(9, "0")}-${added.toString(36).padStart(4, "0")}-${randomUUID()}`;
}

/** Adds one line; refuses an unknown figure, a bad month or span, a negative amount other than a planned loss. */
export async function addPlanLine(run: Run, line: { figure: string; amount: number; from: string; until?: string | null }, actorId: string): Promise<string | null> {
  if (!PLAN_FIGURES.includes(line.figure as PlanFigure) || !Number.isInteger(line.amount)) return null;
  if (line.amount < 0 && line.figure !== "netResult") return null;
  if (!isMonth(line.from) || (line.until && (!isMonth(line.until) || line.until < line.from))) return null;
  const id = orderedId();
  await run(`insert into plan_lines (id, figure, amount, currency, from_month, until_month, created_by) values ($1, $2, $3, 'CHF', $4, $5, $6)`, [id, line.figure, line.amount, line.from, line.until || null, actorId]);
  return id;
}

export async function removePlanLine(run: Run, id: string): Promise<void> {
  await run(`delete from plan_lines where id = $1`, [id]);
}
