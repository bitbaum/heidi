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
import { VARIETY } from "../../variety/active.ts";

export type OutputLanguage = { code: string; name: string };

/** The language names a request can use, per target code. Stems; the phrase around them is below. */
const NAMES: Record<string, string> = {
  fr: "französisch|franzö?sisch|französich|franzöösisch|french|français|francais|francese|franzos|французск\\p{L}*|французски",
  en: "englisch|änglisch|english|anglais|inglese|englais|английск\\p{L}*|английски",
  it: "italienisch|italiänisch|italian|italiano|talian|(?<=en\\s)italien|итальянск\\p{L}*|итальянски",
  de: "deutsch|hochdeutsch|schriftdeutsch|german|allemand|tedesco|tudestg|немецк\\p{L}*|немецки",
  es: "spanisch|spanish|espagnol|spagnolo|spagnuel|испанск\\p{L}*|испански",
  ru: "russisch|russian|russe|russo|russ|русск\\p{L}*|русски",
  pt: "portugiesisch|portuguese|portugais|portoghese|португальск\\p{L}*",
};

/** English names, for the model (`EXPLANATION_LANGUAGE` names the site's; these are the targets). */
const ENGLISH: Record<string, string> = { fr: "French", en: "English", it: "Italian", de: "Standard German", es: "Spanish", ru: "Russian", pt: "Portuguese" };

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
export function languageName(code: string, inLocale: string): string {
  try {
    const name = new Intl.DisplayNames([inLocale === "gsw" || inLocale === "rm" ? "de" : inLocale], { type: "language" }).of(code);
    return name ?? code;
  } catch {
    return code;
  }
}

const TAUGHT = VARIETY.tag.split("-")[0]!;
const BRIDGE = (VARIETY.bridges.find((b) => b.relation === "sibling") ?? VARIETY.bridges[0])?.tag.split("-")[0] ?? "";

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
  const family = new Set([TAUGHT, BRIDGE]);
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
