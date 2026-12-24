"use server";

import { redirect } from "next/navigation";

/**
 * Stores the owner's money policy (`lib/domain/spend/policy.ts`) and comes
 * back to the form: saved, or on the field to correct with everything typed
 * still there. Admins only; nobody
 * else learns that there is something here.
 */
export async function savePolicy(locale: string, form: FormData): Promise<void> {
  const { isLocale, DEFAULT_LOCALE } = await import("@/lib/i18n/locales");
  const back = `/${isLocale(locale) ? locale : DEFAULT_LOCALE}/manage/money/policy`;
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  if (who?.role !== "admin") redirect(back);
  const { policyFromForm, policyQuery, writePolicy } = await import("@bitbaum/adminkit/spend");
  const read = policyFromForm(form);
  if (!read.ok) redirect(`${back}?${policyQuery(form, read.field)}#adk-${read.field}`);
  const { saveSetupValue } = await import("@/lib/pay/settings");
  const { POLICY_SETTING } = await import("@/lib/domain/spend/policy");
  await saveSetupValue(POLICY_SETTING, writePolicy(read.policy));
  redirect(`${back}?saved=1#adk-policy`);
}
