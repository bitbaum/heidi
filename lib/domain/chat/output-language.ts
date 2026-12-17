/**
 * Three languages, kept apart (C03): the interface's, the explanation's, and
 * the one the learner asked the WORK to be in.
 *
 * «Schreib eine E-Mail auf Französisch» is a German request for a French
 * email. Before this, a drafting turn wrote «the main answer» in one language
 * and the model chose which: the draft came back in German, or the draft in
 * French and the explanation in French too. Now the requested output language
 * is read here, deterministically, and the draft and the explanation are
 * asked for, and checked, separately (`draftDrift`).
 *
 * Read only from phrases that NAME a language as the target of the work («auf
 * Französisch», «in English please», «en italien», «по-французски»): the word
 * «French» alone in a sentence about a French colleague is not a request.
 */
import { readLanguage } from "./reply-language.ts";
import { packInScope } from "../../variety/scope.ts";
import { LOCALE_TAGS, type Locale } from "../../i18n/locales.ts";
import { ENGLISH_NAMES as ENGLISH, REQUEST_NAMES as NAMES } from "../../i18n/dictionaries/language-names.ts";

export type OutputLanguage = { code: string; name: string };

/** «auf/uf/in/en/in/на/по-» + a language: the phrase that makes it a target. */
const PREPOSITION = "(?:auf|uf|in|into|en|на|по-)";

const PATTERNS: [string, RegExp][] = Object.entries(NAMES).map(([code, names]) => [
  code,
  new RegExp(`(?<![\\p{L}])(?:${PREPOSITION}\\s*(?:${names})|(?:по-)(?:${names}))(?![\\p{L}])`, "iu"),
]);

/**
 * The language a message asks its work to be in, or null. The LAST one named
 * wins: «schreib es auf Deutsch … nein, doch auf Englisch» is English.
 */
export function requestedOutput(body: string): OutputLanguage | null {
  let best: { at: number; code: string } | null = null;
  for (const [code, re] of PATTERNS) {
    const global = new RegExp(re.source, "giu");
    for (const m of body.matchAll(global)) {
      const at = m.index ?? 0;
      if (!best || at > best.at) best = { at, code };
    }
  }
  return best ? { code: best.code, name: ENGLISH[best.code]! } : null;
}

/** The language name in the reader's own language («français», «французский»), for the one line about a draft. */
export function languageName(code: string, inLocale: Locale): string {
  try {
    const name = new Intl.DisplayNames([LOCALE_TAGS[inLocale]], { type: "language" }).of(code);
    return name ?? code;
  } catch {
    return code;
  }
}

const TAUGHT = () => packInScope().tag.split("-")[0]!;
const BRIDGE = () => (packInScope().bridges.find((b) => b.relation === "sibling") ?? packInScope().bridges[0])?.tag.split("-")[0] ?? "";

/**
 * The language `text` was plainly written in, when that is not `expected`:
 * the drift guard for a draft or an explanation. Null when it is right or
 * when the detector cannot say (a short line, a name, a quotation).
 *
 * The bridge and the variety are one family for this purpose: the written
 * standard where a casual line in dialect was expected is a register question,
 * not drift into another language.
 */
export function drift(text: string, expected: string): string | null {
  const read = readLanguage(text).code;
  if (!read || read === expected) return null;
  const family = new Set([TAUGHT(), BRIDGE()]);
  if (family.has(read) && family.has(expected)) return null;
  return read;
}

/** The second request after a drifted draft or explanation: which part, in which language. */
export function driftInstruction(part: "draft" | "explanation", language: string, found: string): string {
  return [
    `YOUR PREVIOUS ANSWER WAS REFUSED: the ${part} was written in the wrong language (${ENGLISH[found] ?? found}).`,
    part === "draft"
      ? `Write the draft in "text" ONLY in ${language}. Keep every fact, name, time and link of it.`
      : `Write the explanation in "text" ONLY in ${language}. Quoted words of the message stay as they are, in «».`,
    "Same JSON as before.",
  ].join("\n");
}
