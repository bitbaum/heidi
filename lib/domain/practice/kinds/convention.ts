import type { RegionalWord, VarietyPack, WrittenConvention, WrittenConventions } from "../../../variety/pack.ts";
import type { QuestionItem } from "../types.ts";
import type { ExerciseKind } from "./kind.ts";

/**
 * HOW THE REGION WRITES IT: «Which is written the way it is written here?»
 *
 * Two families, both from the pack's `writtenConventions`, where every entry
 * cites the source that writes it down:
 *
 * - a CONVENTION: the region's form beside the one(s) the source names as
 *   another country's or outdated, writing the same thing («14.30 Uhr» /
 *   «14:30 Uhr»): the question is only HOW it is written, never which time;
 * - a WORD: the region's word for a thing, beside the word used elsewhere,
 *   and nothing else. The word used elsewhere is not called wrong — sources
 *   say such words also occur — the question is which one is the region's,
 *   and the feedback says where the other is used.
 *
 *   NOT FOUR OPTIONS, AND NOT THE OTHER WORD AS THE PROMPT. The word question
 *   showed «Schlafanzug» and offered «Pyjama», «Estrich», «Abwart» and
 *   «Schlafanzug» (played at 390px, 2026-12-17): «Estrich» is an attic and
 *   «Abwart» a caretaker, so any reader of German struck both, then struck
 *   the prompt, and was right without knowing a Swiss word. Two words for
 *   the same thing, neither of them printed above, is the question itself.
 *
 * Nothing here names a region or a course: a pack that has conventions gets
 * the questions (and the writing lessons, `lessons/writing.ts`).
 */
function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** The right option among the wrong ones, at a place fixed by the id. */
function placed(id: string, right: string, wrong: readonly string[]): { options: string[]; answer: number } {
  const answer = hash(id) % (wrong.length + 1);
  const options = [...wrong];
  options.splice(answer, 0, right);
  return { options, answer };
}

/** «Source, section»: the source's name before any colon, then where in it. */
export function citation(written: WrittenConventions, source: string, at: string): string {
  const title = written.sources[source]?.title ?? source;
  return at ? `${title.split(":")[0]!.trim()}, ${at}` : title;
}

function ruleItems(written: WrittenConventions, c: WrittenConvention): QuestionItem[] {
  const wrong = c.wrong ?? [];
  // Each wrong form beside the right form that writes the same thing: the same
  // digits or letters («14:30 Uhr» with «14.30 Uhr»). A wrong form with no twin
  // is not asked: the comparison would not be like for like.
  const key = (text: string) => text.normalize("NFKD").replace(/ß/g, "ss").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
  const byRight = new Map<string, string[]>();
  for (const w of wrong) {
    const right = c.right.find((r) => key(r) === key(w));
    if (right) byRight.set(right, [...(byRight.get(right) ?? []), w]);
  }
  return [...byRight].map(([right, others], i) => {
    const id = `convention:${c.id}:${i}`;
    return {
      id,
      kind: "convention",
      marking: "objective",
      ...placed(id, right, others),
      optionsIn: "plain",
      lesson: "convention-rule",
      slots: { right, source: citation(written, c.source, c.at), quote: c.quote },
      source: { kind: "convention", entry: c.id, topic: c.topic },
    };
  });
}

function wordItems(written: WrittenConventions, words: readonly RegionalWord[]): QuestionItem[] {
  const items: QuestionItem[] = [];
  for (const w of words) {
    if (w.regional.includes(" ") || w.elsewhere.includes(" ")) continue;
    const id = `convention:word:${w.regional.toLowerCase()}`;
    items.push({
      id,
      kind: "convention",
      marking: "objective",
      ...placed(id, w.regional, [w.elsewhere]),
      optionsIn: "plain",
      lesson: "convention-word",
      slots: { right: w.regional, other: w.elsewhere, source: citation(written, w.source, w.at) },
      source: { kind: "convention", entry: `word:${w.regional}`, topic: w.category },
    });
  }
  return items;
}

export function conventionQuestions(pack: Pick<VarietyPack, "writtenConventions">): QuestionItem[] {
  const written = pack.writtenConventions;
  if (!written) return [];
  return [...written.conventions.flatMap((c) => ruleItems(written, c)), ...wordItems(written, written.words)];
}

export const CONVENTION_KIND: ExerciseKind = {
  id: "convention",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (m) => conventionQuestions(m.pack),
};
