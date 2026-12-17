import { readLanguage } from "./reply-language.ts";
import { packInScope } from "../../variety/scope.ts";

/**
 * IS THIS TRANSLATION IN THE LANGUAGE IT WAS ASKED FOR? Decided without a model.
 *
 * Measured live on 81f2671 (2026-12-05): «Übersetzen» to Russian came back as
 * «Кommst du heute Abend auch noch vorbei?», the written standard with one
 * Cyrillic letter; to French as the written standard itself. A learner who
 * asked for their own language cannot use either, and cannot tell the
 * second is wrong. Checked here, before anything is shown or stored:
 *
 *  - a word mixing two scripts («Кommst»);
 *  - a target written in its own script (Russian, Greek, Arabic…) answered
 *    mostly in Latin letters;
 *  - a target other than the bridge answered in the bridge or in the variety
 *    (the deterministic detector, `readLanguage`);
 *  - the source handed back unchanged.
 *
 * Only the learner's own words count: quoted text («…») is the thing being
 * explained and may be in any language.
 */

/** The script a target is written in, when it is not Latin. */
const SCRIPT: Record<string, RegExp> = {
  ru: /\p{Script=Cyrillic}/u,
  uk: /\p{Script=Cyrillic}/u,
  el: /\p{Script=Greek}/u,
  ar: /\p{Script=Arabic}/u,
  he: /\p{Script=Hebrew}/u,
  hi: /\p{Script=Devanagari}/u,
  th: /\p{Script=Thai}/u,
  ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u,
  ko: /\p{Script=Hangul}/u,
  zh: /\p{Script=Han}/u,
};

const SCRIPTS = [/\p{Script=Latin}/u, /\p{Script=Cyrillic}/u, /\p{Script=Greek}/u, /\p{Script=Arabic}/u, /\p{Script=Hebrew}/u];

const SIBLING_OF = () => packInScope().bridges.find((b) => b.relation === "sibling") ?? packInScope().bridges[0];
const BRIDGE_OF = () => SIBLING_OF()?.tag.split("-")[0] ?? "";
const TAUGHT_OF = () => packInScope().tag.split("-")[0]!;

export type WrongLanguage = "mixed-script" | "wrong-script" | "bridge" | "variety" | "unchanged";

function unquoted(text: string): string {
  return text.replace(/«[^»]*»|“[^”]*”|„[^“”]*[“”]|"[^"]*"|‹[^›]*›/g, " ");
}

const norm = (s: string) => s.toLowerCase().replace(/[\s.,!?;:…«»"'’]+/g, " ").trim();

/**
 * Why `text` is not a translation into `target`, or null when nothing is wrong.
 * A target that is the bridge or the variety itself is never judged here.
 */
export function wrongLanguage(text: string, target: string, source = ""): WrongLanguage | null {
  if (target === BRIDGE_OF() || target === TAUGHT_OF()) return null;
  const own = unquoted(text);
  const words = own.match(/[\p{L}\p{M}]+/gu) ?? [];
  if (words.some((w) => SCRIPTS.filter((re) => re.test(w)).length > 1)) return "mixed-script";
  const letters = own.match(/\p{L}/gu) ?? [];
  const script = SCRIPT[target];
  if (script && letters.length >= 4) {
    const inScript = letters.filter((l) => script.test(l)).length;
    if (inScript / letters.length < 0.5) return "wrong-script";
  }
  const read = readLanguage(text).code;
  if (read === BRIDGE_OF()) return "bridge";
  if (read === TAUGHT_OF()) return "variety";
  if (source && words.length >= 3 && norm(text) === norm(source)) return "unchanged";
  return null;
}

/** The stricter instruction for the one second look. */
export function strictTranslateInstruction(language: string, why: WrongLanguage): string {
  return [
    `YOUR PREVIOUS TRANSLATION WAS REFUSED (${why}): it was not written in ${language}.`,
    `Write the translation in "text" ONLY in ${language}. Not ${SIBLING_OF()?.name ?? "the source language"}, no ${SIBLING_OF()?.name ?? "source"} words, no mixed scripts${SCRIPT_NAME[why] ?? ""}.`,
    "Same JSON as before.",
  ].join("\n");
}

const SCRIPT_NAME: Partial<Record<WrongLanguage, string>> = {
  "mixed-script": ": every word in one alphabet",
  "wrong-script": ": in that language's own alphabet",
};

/**
 * IS THE EXPLANATION IN THE READER'S LANGUAGE? The other half of a translation
 * INTO the variety: the line itself is the variety, and the one short line
 * about it («text») is for the reader. Measured live on 9f8de40 (2026-12-05):
 * an English learner's «Guten Morgen, wie geht es dir?» came back with the
 * right line and «Ein kurzer Gruß, höflich und informell.», the written
 * standard; a Russian learner's with «Übersetzung ins …», the same. The same
 * checks as a translation, minus «unchanged»: an explanation has no source to
 * hand back. Quoted forms («Guete Morge») are the subject and never count.
 */
export function wrongExplanation(text: string, target: string): WrongLanguage | null {
  if (!text.trim()) return null;
  return wrongLanguage(text, target);
}

/** The stricter instruction for the one second look at an explanation. */
export function strictExplanationInstruction(language: string, variety: string, why: WrongLanguage): string {
  return [
    `YOUR PREVIOUS EXPLANATION WAS REFUSED (${why}): "text" was not written in ${language}.`,
    `Keep "dialect" exactly as it was, in ${variety}. Write "text" ONLY in ${language}: one short line, no ${SIBLING_OF()?.name ?? "source"} words, no mixed scripts${SCRIPT_NAME[why] ?? ""}. Forms of ${variety} you name go in «».`,
    "Same JSON as before.",
  ].join("\n");
}
