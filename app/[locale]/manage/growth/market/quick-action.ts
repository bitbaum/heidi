"use server";

import { revalidatePath } from "next/cache";
import type { QuickState } from "../states";

const MAX_ROWS = 2000;

/**
 * The market's one box (`domain/growth/quick-add.ts`): `do=add` reads what
 * was pasted and adds it, and answers with its workbench
 * (`/manage/growth/org/[key]`); rows copied from a table come back with what
 * importing them would do, and `do=rows` adds them. Admins only; the
 * segment must be one of the workspace's customer types.
 */
export async function quickAction(_prev: QuickState, form: FormData): Promise<QuickState> {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  if (!who || who.role !== "admin") return { status: "error", why: "denied" };
  const { run } = await import("@/lib/db/run");
  const { heidiProfiles } = await import("@/lib/domain/operator/sales");
  const segment = String(form.get("segment") ?? "");
  if (!(await heidiProfiles(run, "de")).some((s) => s.id === segment)) return { status: "error", why: "failed" };
  const { guessColumns, headerRow } = await import("@/lib/kits/crm/columns");
  const { planImport } = await import("@/lib/kits/crm/importing");
  const { accountsIn, applyPlan } = await import("@/lib/domain/growth/accounts");
  const locale = String(form.get("locale") ?? "de").slice(0, 5);

  const plan = async (rows: string[][]) => {
    const h = headerRow(rows);
    const header = rows[h]!;
    const columns = guessColumns(header);
    if (!columns.includes("name") && !columns.includes("parent")) return null;
    const existing = new Map((await accountsIn(run)).map((a) => [a.key, a]));
    return planImport(header, rows.slice(h + 1, h + 1 + MAX_ROWS), columns, { segment, source: "pasted rows", seen: new Date().toISOString().slice(0, 10) }, existing);
  };

  try {
    if (form.get("do") === "rows") {
      const rows = JSON.parse(String(form.get("rows") ?? "[]"));
      if (!Array.isArray(rows) || !rows.every((r) => Array.isArray(r) && r.every((c) => typeof c === "string"))) return { status: "error", why: "failed" };
      const p = await plan(rows.slice(0, MAX_ROWS + 10).map((r: string[]) => r.slice(0, 40).map((c) => c.slice(0, 300))));
      if (!p) return { status: "error", why: "rows-no-name" };
      await applyPlan(run, p);
      revalidatePath(`/${locale}/manage/growth/market`);
      return { status: "imported", added: p.added.length };
    }
    const { quickAdd } = await import("@/lib/domain/growth/quick-add");
    const { fillForm } = await import("@/lib/domain/owner/forms");
    const result = await quickAdd(run, String(form.get("text") ?? "").slice(0, 20_000), segment, { fillLead: (text) => fillForm("lead", text) });
    if (result.status === "nothing") return { status: "error", why: result.why };
    if (result.status === "rows") {
      const p = await plan(result.rows);
      if (!p) return { status: "error", why: "rows-no-name" };
      return { status: "rows", rows: result.rows.slice(0, MAX_ROWS + 10), added: p.added.length, changed: p.changed.length };
    }
    revalidatePath(`/${locale}/manage/growth/market`);
    revalidatePath(`/${locale}/manage/growth`);
    return { status: "added", name: result.name, existed: result.existed, facts: result.facts, href: `/${locale}/manage/growth/org/${encodeURIComponent(result.key)}` };
  } catch {
    return { status: "error", why: "failed" };
  }
}
