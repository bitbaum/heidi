"use server";

import { MAX_TEXT } from "@/lib/kits/forms/fill";

export type FillResult =
  | { values: Record<string, string>; quotes: Record<string, string>; dropped: number; model: string }
  | { error: "empty" | "failed" | "denied" };

/**
 * Proposes values for one of the back office's forms from pasted text
 * (`domain/owner/forms.ts`). Admins only; the form's fields come from the
 * server's own list, so the browser chooses a form, never a prompt. Nothing
 * is saved here.
 */
export async function fillAction(form: string, text: string): Promise<FillResult> {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  if (!who || who.role !== "admin") return { error: "denied" };
  const { fillForm, isFormId } = await import("@/lib/domain/owner/forms");
  if (!isFormId(form)) return { error: "denied" };
  const body = String(text ?? "").slice(0, MAX_TEXT);
  if (!body.trim()) return { error: "empty" };
  try {
    const r = await fillForm(form, body);
    if (!r.model) return { error: "failed" };
    return { values: r.values, quotes: r.quotes, dropped: r.dropped.length, model: r.model };
  } catch {
    return { error: "failed" };
  }
}
