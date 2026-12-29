/**
 * ONE SHORT LINE IN THE LEARNER'S OWN LANGUAGE (DHE-31).
 *
 * Heidi always answers in the variety she teaches (`reply-language.ts`,
 * decided 2026-12-05). That is right for learning and hard on the person who
 * wrote to her in Russian and now holds a Zurich German sentence with nothing
 * that says, in a language they read, what it means. The owner, 2026-12-06:
 * «if someone writes in Russian … there should be Russian help somehow».
 *
 * So the SAME model call fills one more field, `local`: at most about twenty
 * words, in the language the learner wrote in, saying what the answer means.
 * It replaces nothing: the answer is still the variety, and this sits under
 * it as a quiet line.
 *
 * WHAT IT COSTS. No second call and no other model: a few lines of prompt and
 * about forty tokens of output on the chain the turn was already on, so the
 * free chain's per-minute window carries it. Which chain that is is decided
 * where it always was (`model/chain.ts`); nothing here reads or names a model.
 *
 * WHO GETS IT. Everybody whose own language is not the taught variety: a
 * reader of Russian, English, French, and also of Standard German, because a
 * whole sentence of dialect is exactly what a German speaker cannot read
 * either (the glosses under an answer are single words, not the sentence).
 * Somebody writing the variety itself, or reading the site in it, is not
 * asked for and not shown a line: it would be their own answer twice.
 * Never on Translate: there the text IS already in the learner's language.
 *
 * WHICH language is `learnerLanguage`'s answer, read from the messages with
 * no model call. Pure.
 */
import { packInScope } from "../../variety/scope.ts";
import { readDialect } from "../../variety/detect.ts";
import type { ReplyLanguage } from "./reply-language.ts";
import { foreignTo } from "./output-language.ts";
import type { Answer } from "./types.ts";

/** What the line may be at most. Twenty words is what is asked for; a model counts loosely. */
export const LOCAL_MAX_WORDS = 24;
export const LOCAL_MAX_CHARS = 220;

/** The site language that IS the taught variety, from the pack's own tag. */
const VARIETY_CODE = () => packInScope().tag.split("-")[0]!;

/**
 * Is a line in the learner's language wanted on this turn: the turn is not a
 * translation (whose text is in that language already), and the learner's
 * language is not the variety Heidi is answering in.
 */
export function wantsLocal(learner: Pick<ReplyLanguage, "code">, translating: boolean): boolean {
  return !translating && learner.code !== VARIETY_CODE();
}

/** The instruction, appended to the answer format of the same call. */
export function localInstruction(language: string, variety: string = packInScope().name): string {
  return [
    `ONE MORE FIELD in the same JSON object, after "text": "local".`,
    `- "local" is ONE short line in ${language}, at most 20 words: what your answer means, for a reader who wrote to you in ${language}.`,
    `- Plain ${language}. No ${variety} in it except a single quoted form, no greeting, no question, no markup, no line break.`,
    `- It replaces nothing: every other field stays exactly as described, and "text" stays in ${variety}.`,
  ].join("\n");
}

const same = (a: string, b: string) => fold(a) === fold(b);
function fold(s: string): string {
  return s.toLowerCase().replace(/[\s.!?…,;:«»"„“”'’()-]+/g, " ").trim();
}

/**
 * What the model put in `local`, as a line that can be shown, or "".
 *
 * Bounded like everything a model writes: one line, no markup, cut at the
 * word limit with an ellipsis rather than dropped (a slightly long line is
 * still the help that was asked for).
 */
export function readLocal(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const line = raw
    .replace(/[`*_#>]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!line || !/\p{L}/u.test(line)) return "";
  const words = line.split(" ");
  let out = words.length > LOCAL_MAX_WORDS ? `${words.slice(0, LOCAL_MAX_WORDS).join(" ")}…` : line;
  if (out.length > LOCAL_MAX_CHARS) out = `${out.slice(0, LOCAL_MAX_CHARS - 1).trimEnd()}…`;
  return out;
}

/**
 * The answer with its `local` line only where one was asked for and is worth
 * showing. Dropped when it was not asked for (a model that volunteers it), is
 * the answer over again, or is itself the variety: a second line of dialect
 * under the first helps nobody, and it is the one mistake a model makes here.
 * Dropped too when it is plainly in a language the learner did not write in
 * (`foreignTo`): the line is drawn as THEIR language, and English under a
 * Russian reader's answer is a third language on the screen, not help.
 */
export function withLocal(answer: Answer, learner: Pick<ReplyLanguage, "code">, wanted: boolean): Answer {
  const { local, localIn: _was, ...rest } = answer;
  void _was;
  const line = wanted ? readLocal(local) : "";
  if (!line) return rest;
  if (same(line, rest.text) || (rest.dialect && same(line, rest.dialect))) return rest;
  const verdict = readDialect(line, packInScope()).verdict;
  if (verdict === "consistent" || verdict === "area") return rest;
  if (foreignTo(line, [learner.code])) return rest;
  return { ...rest, local: line, localIn: learner.code };
}
