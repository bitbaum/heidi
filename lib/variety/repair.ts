import { check } from "./check.ts";
import type { VarietyPack } from "./pack.ts";

/**
 * Put the pack's own form in where the gate found a word it has one for.
 *
 * WHY. The gate finds «Welches» in a Zurich line and the model is asked once
 * more. Seen live on 2026-11-26: the second answer wrote «Welches» again, and
 * the reader got a line marked "do not send" — with the right word printed
 * right under it («Welches → weles»). When the pack names the replacement
 * and it is ONE word, the product can make the swap itself.
 *
 * Narrow on purpose:
 *  - only a finding whose suggestion is a single word («weles», «nöd»);
 *    «ha gha», «kei / keini» or a suffix like «-ig» need judgement, and stay
 *    marked;
 *  - the first letter keeps its case («Welches» → «Weles»);
 *  - the result faces the gate again, and is used only if it is now clean.
 *    A line that is still flagged is returned as it came, so a learner never
 *    sees a half-repaired line marked as fine.
 *
 * Pure: text in, text out. No model.
 */
const ONE_WORD = /^\p{L}+$/u;

function withCaseOf(original: string, replacement: string): string {
  const first = original.charAt(0);
  return first === first.toUpperCase() && first !== first.toLowerCase()
    ? replacement.charAt(0).toUpperCase() + replacement.slice(1)
    : replacement;
}

export function repairLine(line: string, pack: VarietyPack): { line: string; repaired: boolean } {
  const verdict = check(line, pack);
  if (verdict.ok) return { line, repaired: false };
  const fixable = verdict.findings
    .filter((f) => f.suggest && ONE_WORD.test(f.suggest) && line.slice(f.index, f.index + f.form.length) === f.form)
    .sort((a, b) => b.index - a.index);
  if (fixable.length === 0) return { line, repaired: false };
  let out = line;
  let last = Infinity;
  for (const f of fixable) {
    // Overlapping findings (two rules on one word): keep the rightmost only.
    if (f.index + f.form.length > last) continue;
    out = out.slice(0, f.index) + withCaseOf(f.form, f.suggest as string) + out.slice(f.index + f.form.length);
    last = f.index;
  }
  return check(out, pack).ok ? { line: out, repaired: true } : { line, repaired: false };
}
