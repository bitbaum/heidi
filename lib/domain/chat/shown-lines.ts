/**
 * Nothing in the variety reaches the reader that the gates did not pass.
 *
 * WHY. Live on 2026-12-17 one answer to «How do I say "I'm running ten
 * minutes late" to a colleague?» showed three versions of one sentence: the
 * explanation said «Ich bi z'spöt, ich bi zehn Minute spöter.», under it the
 * line the gate had checked, «Ich bi z spöt, ich bi zäh Minute spööter.», and
 * under that glosses of «z'spöt», «zehn Minute», «spöter» — forms of the
 * explanation's version, which no gate had looked at. The checked line was
 * the only one of the three a learner should have seen.
 *
 * So, after the gates have run (`respond.ts`):
 *   - `withoutRestatement`: a sentence of the explanation that is the line
 *     again in another version is taken out (and an explanation that is the
 *     line word for word becomes a lead); the checked line is right under it.
 *   - `glossesOfShownLines`: a gloss is kept only for a word a shown line holds.
 *   - `withoutFalseBridges`: a line labelled the written standard that is the
 *     variety is not offered under that label (live: «Seit drei Täg ha ich
 *     Fieber.» as «Written standard»).
 *   - `withoutRefusedLine`: a line the gate still refuses after repair and a
 *     second look is not shown at all, marked or not; the reader is told
 *     plainly that Heidi is not sure, in the explanation's language.
 *
 * Pure.
 */
import type { Answer } from "./types.ts";

const words = (text: string) => text.toLocaleLowerCase().match(/\p{L}+/gu) ?? [];
const same = (a: string, b: string) => words(a).join(" ") === words(b).join(" ");

/**
 * The text holds the line again in another version: three words or more,
 * more than half of them in the text, and not the line word for word (a
 * text that quotes the checked line exactly shows nothing unchecked).
 */
export function restatesLine(text: string, line: string): boolean {
  if (!text.trim() || !line.trim() || same(text, line)) return false;
  const inText = new Set(words(text));
  const lineWords = words(line);
  return lineWords.length >= 3 && lineWords.filter((w) => inText.has(w)).length / lineWords.length > 0.5;
}

/** Sentences, each with its closing punctuation and any closing quote. */
function sentences(text: string): string[] {
  return text.match(/[^.!?…]+(?:[.!?…]+[»"”’]?|$)/gu)?.map((s) => s.trim()).filter(Boolean) ?? [text];
}

/** Does this sentence carry a version of the line (whole, or as a quote inside it)? */
function carriesLine(sentence: string, line: string): boolean {
  const quotes = sentence.match(/«[^»]*»|„[^“”]*[“”]|“[^”]*”|"[^"]*"/gu) ?? [];
  if (quotes.some((q) => restatesLine(q, line))) return true;
  return restatesLine(sentence, line);
}

/**
 * The explanation without the sentences that restate the line in another
 * version. Nothing left: `lead`, a sentence the caller has checked (the
 * dictionary's «Here is how to say it …»).
 */
export function withoutRestatement(answer: Answer, lead: string): Answer {
  const line = answer.dialect?.trim();
  if (!line) return answer;
  // The line itself as the explanation says nothing the card under it does not.
  if (same(answer.text, line)) return { ...answer, text: lead };
  if (!restatesLine(answer.text, line)) return answer;
  const kept = sentences(answer.text).filter((s) => !carriesLine(s, line));
  if (kept.length === sentences(answer.text).length) return answer;
  return { ...answer, text: kept.length ? kept.join(" ") : lead };
}

/** Every line the answer shows in the variety, lower-cased: the line, its target-variety suggestions and replies. */
function shownVarietyText(answer: Answer): string {
  return [answer.dialect ?? "", ...answer.suggestions.filter((s) => s.variety !== "bridge").map((s) => s.text), ...(answer.replies ?? [])].join("\n").toLocaleLowerCase();
}

/**
 * Glosses only of words a shown line holds, or the learner's own message
 * (a word they asked about is the subject, «Pire» on its own), compared
 * without case.
 */
export function glossesOfShownLines(answer: Answer, asked = ""): Answer {
  if (answer.glosses.length === 0) return answer;
  const shown = `${shownVarietyText(answer)}\n${asked.toLocaleLowerCase()}`;
  const glosses = answer.glosses.filter((g) => {
    const form = words(g.form).join(" ");
    return form !== "" && new RegExp(`(?<!\\p{L})${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\P{L}+")}(?!\\p{L})`, "u").test(shown);
  });
  return glosses.length === answer.glosses.length ? answer : { ...answer, glosses };
}

/** The written-standard suggestions that `readsAsVariety` says are not, dropped. */
export function withoutFalseBridges(answer: Answer, readsAsVariety: (text: string) => boolean): Answer {
  const suggestions = answer.suggestions.filter((s) => s.variety !== "bridge" || !readsAsVariety(s.text));
  return suggestions.length === answer.suggestions.length ? answer : { ...answer, suggestions };
}

/**
 * A line the gate still refuses is not shown. The refused line, the refused
 * target-variety suggestions and the glosses go; the written-standard
 * suggestions stay (they faced their own gate); the explanation becomes
 * `unsure`. An answer whose line passed is returned as it was.
 */
export function withoutRefusedLine(answer: Answer, unsure: string): Answer {
  const refused = Boolean(answer.dialect) && answer.dialectClean === false;
  const suggestions = answer.suggestions.filter((s) => s.variety === "bridge" || s.clean);
  if (!refused) return suggestions.length === answer.suggestions.length ? answer : { ...answer, suggestions };
  const { dialect: _line, dialectClean: _clean, dialectFlags: _flags, languages: _chips, unvouched: _unvouched, slips: _slips, ...rest } = answer;
  void [_line, _clean, _flags, _chips, _unvouched, _slips];
  return { ...rest, text: unsure, glosses: [], suggestions };
}
