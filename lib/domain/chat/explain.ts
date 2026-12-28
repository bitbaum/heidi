/**
 * The language a learner asked to be EXPLAINED to in, when it is not the
 * taught variety.
 *
 * Heidi answers in the variety by default (DHE-22, 2026-12-05): a learner
 * reads it at their level and asks for a translation when they need one. For
 * somebody who said they follow «hardly a word» or «bits and pieces» of it,
 * an explanation in the variety explains nothing: the live answer of
 * 2026-12-17 told an English beginner what their line meant in Zurich German.
 * Their profile already says so:
 *
 *   hears    how much of the variety they follow (`HEARS`): «little» and
 *            «some» are explained to in the page's language
 *
 * THE PAGE'S LANGUAGE, AND NO OTHER. The profile once held a second answer,
 * «Meanings in», that named a language apart from the site's and won here.
 * It made three languages a learner had to keep apart (the site's, the one
 * explained in, the one learned), and its row said it was independent of the
 * page while exercises moved to that language's site. Retired 2026-12-28:
 * Heidi explains in the language the site is read in (`course/read-in.ts`).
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
export function explainFor(profile: { hears?: Hears | null } | null, page: Locale, varietyCode?: string): Locale | undefined {
  if (!profile?.hears || !BEGINNER_HEARS.includes(profile.hears)) return undefined;
  const site: Locale = page === "rm" ? "de" : page;
  return site === varietyCode ? undefined : site;
}

/** The client's `explain`, checked: a site language that is not the variety, or nothing. */
export function readExplain(raw: unknown, varietyCode: string): Locale | undefined {
  if (typeof raw !== "string" || !isLocale(raw) || raw === varietyCode) return undefined;
  return raw === "rm" ? "de" : raw;
}
