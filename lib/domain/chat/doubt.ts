/**
 * How far a chat line in the variety can be vouched for, and the fixes that
 * need nobody's judgement.
 *
 * WHY. Seen live on 2026-12-01: «Wii isch d'Idee, d' NZZ vo X z'ziehä? … D'
 * NZZ isch räumlich … Namä findä …» passed the chat's check and was offered
 * as a line to send. The check a chat reply passes (`variety/check.ts`) holds
 * only the forms the pack names as wrong. The course's own lines are held to
 * a stricter gate (`variety/purity.ts`: one spelling, no standard forms, no
 * other dialect), and that gate found ten problems in the same line.
 *
 * WHAT IT DOES.
 *   - `purified`: every purity problem with a one-word replacement or a
 *     rule's own fix is put right («Namä» → «Name», «d'Idee» → «d Idee»).
 *   - `doubtOf`: what is still wrong (purity problems left), and the words
 *     the course has never written in any spelling. Measured 2026-12-01: in
 *     each situation's 793 lines, checked against the OTHER situations only,
 *     4% of words were unseen, no line had more than two, and none tripped
 *     the purity gate. The bad line had five unseen words and ten problems.
 *     So a line is doubtful when the gate still objects, or when three or
 *     more words, and at least `UNSEEN_SHARE` of them, are unseen.
 * An unseen word is not a wrong word («entscheide» is fine); it is a word
 * nothing here vouches for, and a line made of many of them is one the
 * reader should not be told is checked.
 *
 * Pure.
 */
import { purityProblems, unattestedWords, type Problem } from "../../variety/purity.ts";
import type { VarietyPack } from "../../variety/pack.ts";

/** Three unseen words, and this share of the line, make it doubtful. */
export const UNSEEN_MIN = 3;
export const UNSEEN_SHARE = 0.08;

const ONE_WORD = /^\p{L}+$/u;

function withCaseOf(original: string, replacement: string): string {
  const first = original.charAt(0);
  return first !== first.toLocaleLowerCase() ? replacement.charAt(0).toLocaleUpperCase() + replacement.slice(1) : replacement;
}

/**
 * The line with every fix that needs no judgement. Overlapping finds («d'
 * Namä» and «Namä») are put right in turns, until nothing changes.
 */
export function purified(line: string, pack: VarietyPack, published: readonly string[]): string {
  let out = line;
  for (let pass = 0; pass < 3; pass++) {
    const next = purifiedOnce(out, pack, published);
    if (next === out) break;
    out = next;
  }
  return out;
}

/** Quoted material in prose: what an explanation quotes is somebody else's words, not the explanation's. */
const QUOTED = /(«[^»]*»|„[^“”]*[“”]|“[^”]*”|"[^"]*")/u;

/**
 * Heidi's own prose in the variety with the same fixes as a line
 * (`purified`), outside quotes only: the explanation wrote «säit» and
 * «d'normali» live (2026-12-17) while its line was put right. A quote is left
 * as written; it is not the explanation's own wording.
 */
export function purifiedProse(text: string, pack: VarietyPack, published: readonly string[]): string {
  return text
    .split(QUOTED)
    .map((part, i) => (i % 2 === 1 ? part : purified(part, pack, published)))
    .join("");
}

/** One pass, later problems first so offsets hold. */
function purifiedOnce(line: string, pack: VarietyPack, published: readonly string[]): string {
  const problems = purityProblems(line, pack, published)
    .filter((p) => p.fixed !== undefined || (p.suggest !== undefined && ONE_WORD.test(p.suggest) && ONE_WORD.test(p.form)))
    .sort((a, b) => b.index - a.index);
  let out = line;
  let end = Infinity;
  for (const p of problems) {
    // Overlapping finds: the later one already rewrote this stretch.
    if (p.index + p.form.length > end) continue;
    if (out.slice(p.index, p.index + p.form.length) !== p.form) continue;
    const to = p.fixed ?? withCaseOf(p.form, p.suggest!);
    out = out.slice(0, p.index) + to + out.slice(p.index + p.form.length);
    end = p.index;
  }
  return out;
}

export type Doubt = {
  /** Purity problems no fix could put right. */
  problems: Problem[];
  /** Words the course has never written. */
  unseen: string[];
  doubtful: boolean;
};

export function doubtOf(line: string, pack: VarietyPack, published: readonly string[]): Doubt {
  const problems = purityProblems(line, pack, published);
  const unseen = unattestedWords(line, pack, published);
  const words = line.match(/\p{L}+/gu)?.length ?? 0;
  const many = unseen.length >= UNSEEN_MIN && unseen.length / Math.max(1, words) >= UNSEEN_SHARE;
  return { problems, unseen, doubtful: problems.length > 0 || many };
}

/** The second request for a doubtful line: what to change, by name. */
export function doubtCorrection(doubt: Doubt, variety: string): string {
  const named = [...new Set([...doubt.problems.map((p) => (p.suggest ? `${p.form} → ${p.suggest}` : p.form)), ...doubt.unseen])];
  return [
    `YOUR PREVIOUS ${variety.toUpperCase()} LINE TO THIS SAME MESSAGE COULD NOT BE CHECKED.`,
    `These words are not ${variety} as this course writes it, or are words it does not know: ${named.join("; ")}.`,
    `Write the whole answer again — same meaning, same JSON. Use the plainest everyday ${variety} words, the`,
    "ones in the vocabulary help above where it has them, and keep the meaning exact: a word that only",
    "sounds right but means something else is worse than a plain one.",
  ].join("\n");
}

/** A word of the translation that says something other than its source. */
export type MeaningSlip = { word: string; means: string; meant: string };

/**
 * One question, asked only of a translation still doubtful after the second
 * try: does any word of it say something other than the source? Seen live on
 * 2026-12-01: «vague» came back as «räumlich» (spatial), a real word the
 * reader cannot tell from the right one. The answer names such words; it
 * never rewrites the line, which only a speaker could.
 */
export function meaningPrompt(source: string, line: string, variety: string, explainIn: string): { system: string; user: string } {
  return {
    system: [
      `You check a translation into ${variety}. Find words of the translation whose MEANING differs from the source:`,
      "a word that means something else, not a spelling or a style you would not choose.",
      `Reply with JSON only: {"slips":[{"word":"the word as written in the translation","means":"what it means, in ${explainIn}","meant":"what the source says there, in ${explainIn}"}]}`,
      `Write "means" and "meant" in ${explainIn}, as short as a dictionary gloss: the reader reads ${explainIn}.`,
      'At most 5. None found: {"slips":[]}.',
    ].join("\n"),
    user: `Source:\n"""${source}"""\n\nTranslation:\n"""${line}"""`,
  };
}

/** The checker's reply, kept only where the word really is in the line. Anything unreadable is no slip. */
export function readSlips(raw: string, line: string): MeaningSlip[] {
  const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return [];
  }
  const slips = (parsed as { slips?: unknown })?.slips;
  if (!Array.isArray(slips)) return [];
  const str = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 80) : "");
  return slips
    .map((s) => ({ word: str((s as MeaningSlip)?.word), means: str((s as MeaningSlip)?.means), meant: str((s as MeaningSlip)?.meant) }))
    .filter((s) => s.word && s.means && s.meant && s.means.toLocaleLowerCase() !== s.meant.toLocaleLowerCase() && line.includes(s.word))
    .slice(0, 5);
}
