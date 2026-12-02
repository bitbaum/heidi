import type { Run } from "../db/run.ts";
import { EMAIL_MAX } from "../config/languages.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../i18n/locales.ts";

/**
 * "Coming soon, get notified" on /plans: an address that asked to be told when
 * passes go on sale.
 *
 * KEPT: the address, the page's language and the time, in `pass_interest`.
 * Nothing about the browser, no IP, no account, no third-party service. Used
 * once, to write when passes are on sale, and deleted with the account whose
 * address it is (`eraseActorData`). The same answer whether or not the
 * address was already there, so the form cannot be used to ask who is on the
 * list.
 */
export type PassNotify = { email: string; locale: Locale };

/** One `@`, something either side, a dot in the domain, no spaces. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readNotify(body: unknown): { ok: true; value: PassNotify } | { ok: false } {
  const b = (body ?? {}) as Record<string, unknown>;
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!email || email.length > EMAIL_MAX || !EMAIL.test(email)) return { ok: false };
  const locale = typeof b.locale === "string" && isLocale(b.locale) ? b.locale : DEFAULT_LOCALE;
  return { ok: true, value: { email, locale } };
}

export async function keepNotify(run: Run, notify: PassNotify): Promise<void> {
  await run(`insert into pass_interest (email, locale) values ($1, $2) on conflict (email) do nothing`, [notify.email, notify.locale]);
}
