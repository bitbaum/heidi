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
import { LOCALE_TAGS, READ_IN, type Locale } from "../../i18n/locales.ts";
import { AREA_REQUESTS, ENGLISH_NAMES as ENGLISH, REQUEST_NAMES as NAMES } from "../../i18n/dictionaries/language-names.ts";
import type { Answer } from "./types.ts";
import { canWriteArea } from "./area-forms.ts";

export type OutputLanguage = { code: string; name: string; /** A dialect area that is no course (`area-forms.ts`). */ area?: string };

/** «auf/uf/in/en/in/на/в/по-» + a language: the phrase that makes it a target. «в английском» is how people say it, whatever the grammar book prefers (2027-01-02). */
const PREPOSITION = "(?:auf|uf|in|into|en|на|в|по-)";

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
  for (const area of AREA_REQUESTS) {
    for (const m of body.matchAll(new RegExp(`(?<!\\p{L})(?:${PREPOSITION}\\s*(?:${area.names})|(?:${area.people}))(?!\\p{L})`, "giu"))) {
      if ((!best || (m.index ?? 0) >= best.at) && canWriteArea(area.id)) return { code: `${area.family}-${area.id}`, name: area.english, area: area.id };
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
  // A dialect area («gsw-…») is held to its family: nothing tells one area's text from another's.
  expected = expected.split("-")[0]!;
  if (!read || read === expected) return null;
  const family = new Set([TAUGHT(), BRIDGE()]);
  if (family.has(read) && family.has(expected)) return null;
  return read;
}

/**
 * The language `line` was plainly written in, when none of `readers` reads it.
 * Null when one of them does, and when the detector cannot say (a short line,
 * a name, a quotation). Whoever reads the site in Swiss German reads the
 * written standard too (`READ_IN`).
 */
export function foreignTo(line: string, readers: readonly string[]): string | null {
  const read = readLanguage(line).code;
  if (!read) return null;
  return readers.some((code) => code === read || READ_IN[code] === read) ? null : read;
}

/**
 * The course's own languages: the taught variety and the bridges related to
 * it (its sibling, its roof). A `gloss` bridge is not one of them: English
 * stands under most courses for a reader they are not written for, and is
 * that reader's language or nobody's.
 */
const COURSE = () => [
  TAUGHT(),
  ...packInScope()
    .bridges.filter((b) => b.relation !== "gloss")
    .map((b) => b.tag.split("-")[0]!),
];

/**
 * A LINE IN A LANGUAGE NOBODY CHOSE IS NOT SHOWN.
 *
 * Live on 2026-12-29, the Russian site with the Zurich German course and a
 * pasted «Grüezi»: the answer in Zurich German, what it means in Russian, and
 * under them a note in English («A greeting is a simple opening, no further
 * context needed.»). A screen has two languages: the one being learned and
 * the reader's own. A third is the model's habit, and nobody was asked
 * whether they read it.
 *
 * So the two quiet lines under a decoded message, `note` and `toneNote`, stay
 * only where they are in one of the turn's languages: the course's own
 * (`COURSE`), or one of `readers` (the language the explanation is written
 * in, the learner's, the page's). Dropped and never asked for again: both are
 * optional, and a caution nobody asked for is not worth a second model call.
 * A line the detector cannot place stays.
 */
export function withoutStrayNotes(answer: Answer, readers: readonly string[]): Answer {
  const allowed = [...COURSE(), ...readers];
  const stray = (line: string | undefined) => Boolean(line) && foreignTo(line!, allowed) !== null;
  const note = stray(answer.note);
  const toneNote = stray(answer.toneNote);
  if (!note && !toneNote) return answer;
  const rest = { ...answer };
  if (note) delete rest.note;
  if (toneNote) delete rest.toneNote;
  return rest;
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
