import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.ts";
import type { Run } from "../../db/run.ts";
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
 * DOUBLE OPT-IN (2026-11-25). When this deployment can send mail, a new
 * wish gets one message with a link, and counts only once the link was
 * opened (`confirmed_at`). The link carries a random token; the table keeps
 * its SHA-256, so the table alone cannot confirm anything. An address that
 * has not confirmed is mailed again at most once a day, whoever types it
 * into the form, and a link works for a week. Without mail the wish is kept
 * as typed, unconfirmed, and the form says no mail will come, as before.
 * Rows from before this existed are unconfirmed and are left exactly as they
 * are: nobody is mailed retroactively.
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
/** An unconfirmed address is not mailed again sooner than this. */
export const RESEND_AFTER_MS = 24 * 60 * 60_000;
/** How long a confirmation link works. */
export const LINK_TTL_MS = 7 * 24 * 60 * 60_000;

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** A token for the link, and the hash the table keeps. */
export function newToken(): { token: string; hash: string } {
  const token = randomBytes(24).toString("base64url");
  return { token, hash: hashToken(token) };
}

/**
 * What became of a wish:
 *   `send`       kept, and this token is the outstanding one: mail the link.
 *   `waiting`    a link went out less than a day ago; nothing is sent again.
 *   `confirmed`  this address already confirmed this language.
 *   `kept`       kept without a token, because no mail can be sent here.
 */
export type Kept = "send" | "waiting" | "confirmed" | "kept";

/**
 * $1 email · $2 language · $3 region · $4 locale · $5 token hash or null ·
 * $6 now · $7 the time before which an earlier mail no longer blocks a new one.
 *
 * One statement. A later region replaces an earlier one and a blank one does
 * not erase it, as before. The token is replaced only when a new mail is due.
 */
const KEEP = `
insert into language_interest (email, language, region, locale, confirm_token, confirm_sent_at)
values ($1, $2, $3, $4, $5, case when $5::text is null then null else $6::timestamptz end)
on conflict (email, language) do update set
  region = coalesce(excluded.region, language_interest.region),
  locale = excluded.locale,
  confirm_token = case when language_interest.confirmed_at is null and excluded.confirm_token is not null
                        and (language_interest.confirm_sent_at is null or language_interest.confirm_sent_at < $7::timestamptz)
                       then excluded.confirm_token else language_interest.confirm_token end,
  confirm_sent_at = case when language_interest.confirmed_at is null and excluded.confirm_token is not null
                          and (language_interest.confirm_sent_at is null or language_interest.confirm_sent_at < $7::timestamptz)
                         then excluded.confirm_sent_at else language_interest.confirm_sent_at end
returning confirmed_at, confirm_token`;

export async function keepInterest(run: Run, interest: Interest, hash: string | null, now: Date = new Date()): Promise<Kept> {
  const [row] = await run(KEEP, [
    interest.email,
    interest.language,
    interest.region,
    interest.locale,
    hash,
    now.toISOString(),
    new Date(now.getTime() - RESEND_AFTER_MS).toISOString(),
  ]);
  if (row?.confirmed_at) return "confirmed";
  if (!hash) return "kept";
  return row?.confirm_token === hash ? "send" : "waiting";
}

/** The mail could not be sent: let the next attempt send one, instead of waiting a day for nothing. */
export async function mailFailed(run: Run, hash: string): Promise<void> {
  await run(`update language_interest set confirm_sent_at = null where confirm_token = $1`, [hash]);
}

/**
 * The link was opened. Confirms the wish the token belongs to and uses the
 * token up; null when the token is unknown, used or older than a week.
 */
export async function confirmInterest(run: Run, token: string, now: Date = new Date()): Promise<{ language: string; locale: Locale } | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const [row] = await run(
    `update language_interest set confirmed_at = coalesce(confirmed_at, $2::timestamptz), confirm_token = null
      where confirm_token = $1 and confirm_sent_at > $3::timestamptz
      returning language, locale`,
    [hashToken(token), now.toISOString(), new Date(now.getTime() - LINK_TTL_MS).toISOString()],
  );
  if (!row) return null;
  const locale = typeof row.locale === "string" && isLocale(row.locale) ? row.locale : DEFAULT_LOCALE;
  return { language: String(row.language), locale };
}

/** Every wish under one address. Called when the account with it is deleted. */
export async function forgetInterest(email: string): Promise<void> {
  const address = email.trim().toLowerCase();
  if (!address) return;
  await db.delete(languageInterest).where(eq(languageInterest.email, address));
}
