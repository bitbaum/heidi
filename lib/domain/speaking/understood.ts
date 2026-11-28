/**
 * Did a recogniser get the MEANING of a spoken dialect line?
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

export function understood(meant: string, heard: string): Understood {
  const got = words(heard);
  if (got.length === 0) return "nothing";
  const want = words(meant);
  if (want.length === 0) return "partly";
  const found = want.filter((w) => got.some((g) => alike(w, g))).length;
  return found / want.length >= ENOUGH ? "same" : "partly";
}
