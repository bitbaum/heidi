import { eq, sql } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { languageInterest } from "../../db/schema.ts";
import { EMAIL_MAX, REGION_MAX, isPlannedLanguage, type PlannedLanguageId } from "../../config/languages.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../i18n/locales.ts";

/**
 * "Tell me when this language is ready" — reading the form, and keeping it.
 *
 * WHAT IS KEPT: the address, the language, the region if they wrote one, the
 * interface language and the time. Nothing about the browser, no IP, no
 * account. See the note on the table in `lib/db/schema.ts` for what the list
 * may be used for.
 *
 * NO CONFIRMATION MAIL YET, said plainly. A double opt-in needs a signed
 * link, a route that verifies it and the mail in seven languages; that is its
 * own piece of work. Until it exists an address is stored as typed, which is
 * why the consent line says what happens, why the route is rate-limited, and
 * why nothing is ever sent to this list except the one message it was asked
 * for.
 */
export type Interest = { email: string; language: PlannedLanguageId; region: string | null; locale: Locale };

export type InterestProblem = "email" | "language" | "consent";

/** One `@`, something either side, a dot in the domain, no spaces. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readInterest(body: unknown): { ok: true; value: Interest } | { ok: false; problem: InterestProblem } {
  const b = (body ?? {}) as Record<string, unknown>;
  // Consent is a fact about the request, not a default: absent is "no".
  if (b.consent !== true) return { ok: false, problem: "consent" };
  if (!isPlannedLanguage(b.language)) return { ok: false, problem: "language" };
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!email || email.length > EMAIL_MAX || !EMAIL.test(email)) return { ok: false, problem: "email" };
  const region = typeof b.region === "string" ? b.region.replace(/\s+/g, " ").trim().slice(0, REGION_MAX) : "";
  const locale = typeof b.locale === "string" && isLocale(b.locale) ? b.locale : DEFAULT_LOCALE;
  return { ok: true, value: { email, language: b.language, region: region || null, locale } };
}

/**
 * Keep it. Asking twice for the same language is not an error and tells the
 * caller nothing: the answer is the same whether the address was already
 * there, so the form cannot be used to find out who is on the list.
 */
export async function keepInterest(interest: Interest): Promise<void> {
  await db
    .insert(languageInterest)
    .values(interest)
    .onConflictDoUpdate({
      target: [languageInterest.email, languageInterest.language],
      // A later region replaces an earlier one; a blank one does not erase it.
      set: { region: sql`coalesce(excluded.region, ${languageInterest.region})`, locale: interest.locale },
    });
}

/** Every wish under one address. Called when the account with it is deleted. */
export async function forgetInterest(email: string): Promise<void> {
  const address = email.trim().toLowerCase();
  if (!address) return;
  await db.delete(languageInterest).where(eq(languageInterest.email, address));
}
