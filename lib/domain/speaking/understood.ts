/**
 * Did a recogniser get a spoken line?
 *
 * WHY THIS EXISTS. The say-aloud step of a situation shows the learner their
 * own recording and the line as the pack writes it, and nothing else. Asked
 * on 2026-11-28 by somebody doing it: "it should show if it actually
 * recognised what I said". It cannot show what they said: every recogniser
 * there is hears dialect and writes Standard German (HEIDI.md §7.4). But
 * that is exactly one honest thing to show. The learner was asked to get a
 * German meaning across; if a machine that has never heard them writes that
 * meaning back, they were understandable.
 *
 * WHAT IT COMPARES WITH DEPENDS ON THE COURSE (`understoodPlan`). Where the
 * recogniser writes the course's own language (Swiss French, Italian, Swiss
 * Standard German), the transcript is compared with the line as the course
 * writes it, in that language. Where it translates (Zurich German into
 * Standard German), with the meaning, which is in the language it writes.
 * Comparing a French transcript with an English meaning could never come
 * back «same»: the first courses after Zurich all did (evaluation,
 * 2026-12-17).
 *
 * WHAT IT IS NOT. Not a transcript of what was said, not a mark for
 * pronunciation, and never a correction of forms (§8: the forms in a
 * transcript are the recogniser's). Three outcomes and no number:
 *
 *   same     the words of the meaning came back
 *   partly   something came back, and it is shown beside what was meant
 *   nothing  no words: on two seconds of dialect that says little
 *
 * Pure: two strings in, one word out.
 */
export type Understood = "same" | "partly" | "nothing";

/** Words as a recogniser and a pack both write them: lower case, no punctuation, «ß» as «ss». */
function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * How much of the meaning has to come back for "same". A recogniser drops a
 * particle and writes «mach» for «mache»; four words of five is the meaning.
 */
export const ENOUGH = 0.75;

/**
 * «mache» and «mach», «gehe» and «geh»: one word to a listener. An ending,
 * so at most two letters apart: «nach» is not «nachschauen».
 */
const alike = (a: string, b: string) =>
  a === b || (Math.min(a.length, b.length) > 2 && Math.abs(a.length - b.length) <= 2 && (a.startsWith(b) || b.startsWith(a)));

/** What the check sends a recogniser, and what it holds the answer against. */
export type UnderstoodPlan = {
  /** The language the recogniser is asked to write (`de`, `fr`). */
  language: string;
  /** `line`: the course's own line, as written; `meaning`: the line's meaning in the bridge language. */
  against: "line" | "meaning";
};

/**
 * The plan for a course's target variety, or null where no recogniser hears
 * it at all (Romansh): the check is then not offered, because a recogniser
 * guessing at a language it does not know returns a fluent sentence in
 * another one.
 *
 *   faithful    asks for the variety's own language, compares with the line
 *   translated  asks for the language it is written down in, the bridge's,
 *               and compares with the meaning
 */
export function understoodPlan(target: { recognised: boolean; transcribable: boolean; recognitionLang: string }, bridgeTag: string): UnderstoodPlan | null {
  if (!target.recognised) return null;
  if (target.transcribable) return { language: target.recognitionLang, against: "line" };
  return { language: bridgeTag.split("-")[0]!.toLowerCase(), against: "meaning" };
}

/** The sentence the plan holds a transcript against. */
export function expectedLine(plan: UnderstoodPlan, line: { model: string; meaning: string }): string {
  return plan.against === "line" ? line.model : line.meaning;
}

export function understood(meant: string, heard: string): Understood {
  const got = words(heard);
  if (got.length === 0) return "nothing";
  const want = words(meant);
  if (want.length === 0) return "partly";
  const found = want.filter((w) => got.some((g) => alike(w, g))).length;
  return found / want.length >= ENOUGH ? "same" : "partly";
}
