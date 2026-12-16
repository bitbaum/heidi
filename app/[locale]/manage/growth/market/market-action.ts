"use server";

import { revalidatePath } from "next/cache";
import { FIELDS, type FieldId } from "@/lib/kits/crm/columns";

export type ImportState = {
  error: string | null;
  file: string;
  header: string[];
  columns: (FieldId | null)[];
  /** The rows under the header, sent back on import so the file is not uploaded twice. */
  rows: string[][];
  sample: string[][];
  plan: { added: number; changed: number; same: number; skipped: number } | null;
  segment: string;
  kind: string;
  source: string;
  url: string;
  imported: { added: number; changed: number } | null;
};

export const EMPTY: ImportState = { error: null, file: "", header: [], columns: [], rows: [], sample: [], plan: null, segment: "", kind: "", source: "", url: "", imported: null };

const MAX_ROWS = 5000;
const MAX_COLUMNS = 40;
const MAX_CELL = 300;

/** Rows as the client sent them back: a list of lists of short strings, or null. */
function rowsFrom(raw: string): string[][] | null {
  try {
    const v = JSON.parse(raw);
    if (!Array.isArray(v) || v.length > MAX_ROWS + 1) return null;
    return v.every((r) => Array.isArray(r) && r.length <= MAX_COLUMNS && r.every((c) => typeof c === "string")) ? v.map((r: string[]) => r.map((c) => c.slice(0, MAX_CELL))) : null;
  } catch {
    return null;
  }
}

/**
 * The market's import: read a list (`do=read`), recheck with changed column
 * meanings (`do=plan`), or write it (`do=import`). Admins only. Nothing is
 * saved before `import`, and `import` plans again on the server from the
 * rows it is given, so a stale preview cannot write anything else.
 */
export async function marketImport(prev: ImportState, form: FormData): Promise<ImportState> {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  if (!who || who.role !== "admin") return { ...prev, error: "denied" };
  const { CRM_SEGMENTS } = await import("@/lib/config/growth");
  const { guessColumns, headerRow } = await import("@/lib/kits/crm/columns");
  const { planImport } = await import("@/lib/kits/crm/importing");
  const { run } = await import("@/lib/db/run");
  const { accountsIn, applyPlan, SPACE } = await import("@/lib/domain/growth/accounts");
  const step = String(form.get("do") ?? "read");
  const segment = String(form.get("segment") ?? "");
  if (!CRM_SEGMENTS.some((s) => s.id === segment)) return { ...prev, error: "segment" };
  const meta = {
    segment,
    kind: String(form.get("kind") ?? "").trim().slice(0, 40),
    source: String(form.get("source") ?? "").trim().slice(0, 160),
    url: String(form.get("url") ?? "").trim().slice(0, 400),
  };

  let file = prev.file;
  let header: string[];
  let rows: string[][];
  let columns: (FieldId | null)[];
  try {
    if (step === "read") {
      const upload = form.get("file");
      if (!(upload instanceof File) || upload.size === 0) return { ...EMPTY, ...meta, error: "nofile" };
      const { readSheets } = await import("@/lib/kits/sheets/read");
      const sheets = readSheets(new Uint8Array(await upload.arrayBuffer()), upload.name);
      const sheet = [...sheets].sort((a, b) => b.rows.length - a.rows.length)[0];
      if (!sheet || sheet.rows.length < 2) return { ...EMPTY, ...meta, error: "empty" };
      const h = headerRow(sheet.rows);
      header = sheet.rows[h]!.slice(0, MAX_COLUMNS);
      rows = sheet.rows.slice(h + 1, h + 1 + MAX_ROWS).map((r) => r.slice(0, MAX_COLUMNS).map((c) => c.slice(0, MAX_CELL)));
      columns = guessColumns(header);
      file = upload.name.slice(0, 120);
      if (!meta.source) meta.source = upload.name.replace(/\.[^.]+$/, "").slice(0, 160);
    } else {
      const all = rowsFrom(String(form.get("rows") ?? ""));
      if (!all || all.length < 1) return { ...prev, error: "empty" };
      [header, ...rows] = all as [string[], ...string[][]];
      columns = header.map((_, i) => {
        const v = String(form.get(`col-${i}`) ?? "");
        return (FIELDS as readonly string[]).includes(v) ? (v as FieldId) : null;
      });
    }
    if (!columns.includes("name") && !columns.includes("parent")) return { ...prev, ...meta, file, header, rows, columns, sample: rows.slice(0, 5), plan: null, imported: null, error: "noname" };
    const existing = new Map((await accountsIn(run, SPACE)).map((a) => [a.key, a]));
    const plan = planImport(header, rows, columns, { segment, ...(meta.kind ? { kind: meta.kind } : {}), source: meta.source || file, ...(meta.url ? { url: meta.url } : {}), file, seen: new Date().toISOString().slice(0, 10) }, existing);
    const counts = { added: plan.added.length, changed: plan.changed.length, same: plan.same, skipped: plan.skipped.length };
    if (step === "import") {
      await applyPlan(run, plan, SPACE);
      revalidatePath("/[locale]/manage/growth/market", "page");
      return { ...EMPTY, segment, imported: { added: counts.added, changed: counts.changed } };
    }
    return { error: null, file, header, columns, rows, sample: rows.slice(0, 5), plan: counts, ...meta, imported: null };
  } catch (e) {
    return { ...prev, ...meta, error: e instanceof Error && /xlsx|csv|5 MB|readable/.test(e.message) ? e.message : "failed" };
  }
}
