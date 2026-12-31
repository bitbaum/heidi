import type { Dictionary } from "@/lib/i18n";
import type { PracticeItem } from "@/lib/domain/practice/types";

/**
 * What a question asks, in one sentence: the heading every exercise has.
 *
 * ONE RULE FOR EVERY PLACE A QUESTION IS SHOWN: a sitting, a lesson, a test,
 * a challenge, a room played together. Challenges had a copy of their own,
 * and a question about a synonym asked «What does this word mean?» there.
 */
export function askOf(item: PracticeItem, ask: Dictionary["practice"]["ask"], { newWord = false }: { newWord?: boolean } = {}): string {
  if (item.kind === "pair") return item.variety === "target" ? ask.pairTarget : ask.pairBridge;
  // «Do you still know this one?» is a question about a word met before.
  if (item.kind === "card" && newWord) return ask.cardNew;
  if (item.kind === "meaning") {
    if (item.relation) return ask[item.relation];
    // A cognate is asked from German: which Zurich word says this.
    if (item.german) return ask.meaningFromGerman;
    // A word shown without a sentence has no "here" to mean something in.
    if (item.said === item.focus) return ask.meaningAlone;
  }
  return ask[item.kind];
}
