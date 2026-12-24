"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

/** The page to come back to, and the signed-in admin: nobody else gets past this. */
async function gate(locale: string): Promise<{ back: string; actorId: string }> {
  const { isLocale, DEFAULT_LOCALE } = await import("@/lib/i18n/locales");
  const back = `/${isLocale(locale) ? locale : DEFAULT_LOCALE}/manage/investors`;
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  if (who?.role !== "admin") redirect(back);
  return { back, actorId: who.actorId };
}

/** Makes a personal link to the presentation and comes back to it, ready to send. */
export async function makeLink(locale: string, form: FormData): Promise<void> {
  const { back, actorId } = await gate(locale);
  const { run } = await import("@/lib/db/run");
  const { makeInvestorLink } = await import("@/lib/domain/owner/investor-links");
  const days = String(form.get("days") ?? "");
  const made = await makeInvestorLink(run, { label: String(form.get("label") ?? ""), interest: String(form.get("interest") ?? ""), days: days === "never" ? null : Number(days) }, actorId);
  redirect(made ? `${back}?made=${made.id}#ready` : `${back}?failed=1#new-link`);
}

export async function closeLink(locale: string, form: FormData): Promise<void> {
  const { back } = await gate(locale);
  const { run } = await import("@/lib/db/run");
  const { revokeInvestorLink } = await import("@/lib/domain/owner/investor-links");
  await revokeInvestorLink(run, String(form.get("id") ?? ""));
  revalidatePath(back);
}

/** Stores the owner's own two parts of the presentation. */
export async function saveTexts(locale: string, form: FormData): Promise<void> {
  const { back } = await gate(locale);
  const { saveSetupValue } = await import("@/lib/pay/settings");
  const { INVESTOR_TEXTS_SETTING, writeInvestorTexts } = await import("@/lib/domain/owner/investor-texts");
  await saveSetupValue(INVESTOR_TEXTS_SETTING, writeInvestorTexts({ about: form.get("about"), ask: form.get("ask") }));
  redirect(`${back}?saved=1#your-words`);
}
