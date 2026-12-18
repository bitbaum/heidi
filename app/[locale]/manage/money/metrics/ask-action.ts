"use server";

import type { AskAnswer } from "@bitbaum/adminkit/metrics";

export type AskState = { question: string; answer: AskAnswer | null; error: boolean };

/** "Ask a question": admins only, on demand, free models only (`domain/owner/ask.ts`). */
export async function askAction(_previous: AskState, form: FormData): Promise<AskState> {
  const question = String(form.get("question") ?? "").trim().slice(0, 500);
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  if (!who || who.role !== "admin" || !question) return { question, answer: null, error: !question ? false : true };
  try {
    const { run } = await import("@/lib/db/run");
    const { askHeidi } = await import("@/lib/domain/owner/ask");
    return { question, answer: await askHeidi(run, question), error: false };
  } catch {
    return { question, answer: null, error: true };
  }
}
