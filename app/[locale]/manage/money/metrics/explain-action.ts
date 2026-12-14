"use server";

import type { Explanation } from "@/lib/kits/metrics/explain";

export type ExplainState = { result: Explanation | null; error: boolean };

/** "Explain this month": admins only, on demand, free models only (`domain/owner/explain.ts`). */
export async function explainAction(_previous: ExplainState, form: FormData): Promise<ExplainState> {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  if (!who || who.role !== "admin") return { result: null, error: true };
  try {
    const { run } = await import("@/lib/db/run");
    const { explainHeidiMonth } = await import("@/lib/domain/owner/explain");
    const { explainWords } = await import("@/lib/i18n/dictionaries/metrics");
    const { wordsLocale } = await import("@/lib/i18n/dictionaries/operator");
    const { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } = await import("@/lib/i18n/locales");
    const raw = String(form.get("locale") ?? "");
    const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
    const words = explainWords(wordsLocale(locale));
    return { result: await explainHeidiMonth(run, { writeIn: words.writeIn, numbers: LOCALE_TAGS[locale] }), error: false };
  } catch {
    return { result: null, error: true };
  }
}
