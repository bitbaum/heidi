/**
 * The words that make a «Stimmt das?» claim false, for its «fix it» step
 * (`VerifyView`): the learner taps the word of the claim that is wrong, and
 * sees the true meaning with the words the claim dropped in bold.
 */
import { tokensOf } from "../../text/words.ts";

/** A word as compared: letters only, case-folded («Dort,» and «dort» are one). */
export function bare(word: string): string {
  return (word.match(/\p{L}+/gu) ?? []).join("").toLocaleLowerCase();
}

/** The words of `claim` that `truth` does not have: what turns the claim false. */
export function differing(claim: string, truth: string): string[] {
  const words = (text: string) => tokensOf(text).map(bare).filter(Boolean);
  const have = new Set(words(truth));
  return [...new Set(words(claim).filter((w) => !have.has(w)))];
}
