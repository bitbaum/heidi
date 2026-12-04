import { saysWord } from "../../text/words.ts";
import type { PracticeItem } from "./types.ts";

/**
 * RUDE MATERIAL IS OPT-IN.
 *
 * The word list marks how a word lands (`VocabularyEntry.register`): `casual`
 * among friends, `rude` an insult to a stranger. Slang is taught so that it
 * is UNDERSTOOD when heard, with a note on where it fits. But a course that
 * drills «Tubel» and «huere» into somebody who then says them to a landlord
 * has done harm, and nobody asked for them: so the questions about rude
 * words, and the scene lines that say one, are asked only of a learner who
 * switched that on in the profile. Casual words stay for everybody.
 *
 * WHAT IS RUDE IS THE PACK'S: the caller passes the words marked so, and a
 * line is rude when it says one of them. No list of words lives here.
 */
export type Rude = {
  /** The vocabulary words marked rude. */
  words: ReadonlySet<string>;
  /** `scene:line` of every scene line that says one. */
  lines: ReadonlySet<string>;
};

export function rudeIn(
  vocabulary: readonly { target: string; register?: string }[],
  scenes: readonly { id: string; phrases: readonly { target: string }[] }[],
): Rude {
  const words = new Set(vocabulary.filter((word) => word.register === "rude").map((word) => word.target));
  const lines = new Set<string>();
  for (const scene of scenes) {
    scene.phrases.forEach((phrase, line) => {
      if ([...words].some((word) => saysWord(phrase.target, word))) lines.add(`${scene.id}:${line}`);
    });
  }
  return { words, lines };
}

/** Whether a question is about a rude word or a line that says one. */
export function isRude(item: PracticeItem, rude: Rude): boolean {
  const source = item.source;
  if (source.kind === "word") return rude.words.has(source.word);
  if (source.kind === "situation" && source.line !== undefined) return rude.lines.has(`${source.scene}:${source.line}`);
  return false;
}

/**
 * The pool for THIS learner: without the rude questions unless they opted in.
 * The same array comes back when nothing is taken out.
 */
export function withoutRude<T extends PracticeItem>(items: readonly T[], rude: Rude, optedIn: boolean): readonly T[] {
  if (optedIn || (rude.words.size === 0 && rude.lines.size === 0)) return items;
  const kept = items.filter((item) => !isRude(item, rude));
  return kept.length === items.length ? items : kept;
}
