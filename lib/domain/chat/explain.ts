/**
 * The language a learner asked to be EXPLAINED to in, when it is not the
 * taught variety.
 *
 * Heidi answers in the variety by default (DHE-22, 2026-12-05): a learner
 * reads it at their level and asks for a translation when they need one. For
 * somebody who said they follow «hardly a word» or «bits and pieces» of it,
 * an explanation in the variety explains nothing: the live answer of
 * 2026-12-17 told an English beginner what their line meant in Zurich German.
 * Their profile already says so, twice over:
 *
 *   explain  the language meanings are shown in (`ProfileRecord.explain`):
 *            asked for by name, so it wins
 *   hears    how much of the variety they follow (`HEARS`): «little» and
 *            «some» are explained to in the page's language
 *
 * Read on the client from the profile (`chat-prefs.ts`) and checked again on
 * the server (`readExplain`), which trusts nothing the client sends. Pure.
 */
import { isLocale, type Locale } from "../../i18n/locales.ts";
import type { Hears } from "../profile/profile.ts";

/** Who follows this little of the variety is explained to in their own language. */
const BEGINNER_HEARS: readonly Hears[] = ["little", "some"];

/**
 * The language to explain in, or undefined for the default (the variety).
 * Romansh pages are explained to in German, as the chat does everywhere
 * (`learnerLanguage`). The variety's own page needs nothing.
 */
export function explainFor(profile: { explain?: string | null; hears?: Hears | null } | null, page: Locale, varietyCode?: string): Locale | undefined {
  const asked = profile?.explain && isLocale(profile.explain) ? profile.explain : undefined;
  const chosen = asked ?? (profile?.hears && BEGINNER_HEARS.includes(profile.hears) ? page : undefined);
  if (!chosen) return undefined;
  const site: Locale = chosen === "rm" ? "de" : chosen;
  return site === varietyCode ? undefined : site;
}

/** The client's `explain`, checked: a site language that is not the variety, or nothing. */
export function readExplain(raw: unknown, varietyCode: string): Locale | undefined {
  if (typeof raw !== "string" || !isLocale(raw) || raw === varietyCode) return undefined;
  return raw === "rm" ? "de" : raw;
}
