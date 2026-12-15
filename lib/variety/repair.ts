import { check } from "./check.ts";
import { bridgeGrammar, type BridgeGrammar, type VarietyPack } from "./pack.ts";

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
/** A suffix fix such as «-ig» for «-ung»: the pack names the ending, not the word. */
const SUFFIX = /^-(\p{L}+)$/u;

/**
 * The word with the pack's ending in place of «-ung» / «-ungen»: «Heizung» →
 * «Heizig», «Wohnungen» → «Wohnige». Seen live 2026-11-26: «d'Heizung i üsem
 * Wohnig» flagged «Heizung → -ig» and left marked, one ending from clean.
 * Only that suffix, the one the pack writes a suffix fix for; anything else
 * returns null and stays marked.
 */
function withSuffix(form: string, suggest: string, suffix: BridgeGrammar["nounSuffix"]): string | null {
  const ending = SUFFIX.exec(suggest)?.[1];
  // The bridge's noun ending is the pack's (`BridgeGrammar.nounSuffix`); a bridge without one gets no suffix fix.
  if (!ending || !suffix) return null;
  const m = suffix.pattern.exec(form);
  if (!m) return null;
  return form.slice(0, m.index) + ending + (m[2] ? suffix.pluralAs : "");
}

/** What a finding becomes, or null when it needs judgement. */
function replacement(form: string, suggest: string | undefined, suffix: BridgeGrammar["nounSuffix"]): string | null {
  if (!suggest) return null;
  if (ONE_WORD.test(suggest)) return withCaseOf(form, suggest);
  return withSuffix(form, suggest, suffix);
}

function withCaseOf(original: string, replacement: string): string {
  const first = original.charAt(0);
  return first === first.toUpperCase() && first !== first.toLowerCase()
    ? replacement.charAt(0).toUpperCase() + replacement.slice(1)
    : replacement;
}

/**
 * The same swap for the HOUSE forms the gate lets through: «het» for «hät»,
 * «nid» for «nöd», «dr» for «de». They are `dispreferred`, so the gate does
 * not refuse a line for them and nothing asked the model again; the reader
 * simply got a line the course itself would never print. Where the pack
 * names the one-word form, it is put in. Kept only if the line has fewer
 * such findings afterwards and is still clean at the gate's own threshold.
 */
export function polishLine(line: string, pack: VarietyPack): string {
  const before = check(line, pack, "dispreferred");
  if (before.findings.length === 0) return line;
  const out = swap(line, before.findings, bridgeGrammar(pack)?.nounSuffix);
  if (out === line) return line;
  const after = check(out, pack, "dispreferred");
  return after.findings.length < before.findings.length && (check(out, pack).ok || !check(line, pack).ok) ? out : line;
}

export function repairLine(line: string, pack: VarietyPack): { line: string; repaired: boolean } {
  const verdict = check(line, pack);
  if (verdict.ok) return { line, repaired: false };
  const out = swap(line, verdict.findings, bridgeGrammar(pack)?.nounSuffix);
  if (out === line) return { line, repaired: false };
  return check(out, pack).ok ? { line: out, repaired: true } : { line, repaired: false };
}

/** Every finding the pack names a one-word (or suffix) form for, replaced; right to left so offsets hold. */
function swap(line: string, findings: readonly { form: string; suggest?: string; index: number }[], suffix: BridgeGrammar["nounSuffix"]): string {
  const verdict = { findings };
  const fixable = verdict.findings
    .filter((f) => replacement(f.form, f.suggest, suffix) !== null && line.slice(f.index, f.index + f.form.length) === f.form)
    .sort((a, b) => b.index - a.index);
  if (fixable.length === 0) return line;
  let out = line;
  let last = Infinity;
  for (const f of fixable) {
    // Overlapping findings (two rules on one word): keep the rightmost only.
    if (f.index + f.form.length > last) continue;
    out = out.slice(0, f.index) + (replacement(f.form, f.suggest, suffix) as string) + out.slice(f.index + f.form.length);
    last = f.index;
  }
  return out;
}

const QUOTED = /(«[^»]*»|„[^“”]*[“”]|“[^”]*”|"[^"]*"|‹[^›]*›)/;

/**
 * Prose Heidi wrote IN the variety (her chat reply), in the house forms: the
 * same house-form swaps as `polishLine`, applied to each
 * stretch OUTSIDE quotation marks, because a quoted form is the subject of the
 * sentence, not Heidi's own spelling. Without it «wenn» or «hesch» in an
 * ordinary reply was refused, and a refusal costs a second model call.
 */
export function polishProse(text: string, pack: VarietyPack): string {
  return text
    .split(QUOTED)
    .map((part, i) => {
      // House forms only here: a form the gate refuses is `repairProse`'s, after the gate has spoken.
      return i % 2 === 1 || !check(part, pack).ok ? part : polishLine(part, pack);
    })
    .join("");
}

/**
 * The refused forms of prose in the variety, put right where the pack names the
 * one-word form, outside quotation marks: the same repair a dialect line gets
 * (`repairLine`) before a second model call is spent. Kept only when every
 * stretch comes out clean, exactly like `repairLine`.
 */
export function repairProse(text: string, pack: VarietyPack): { line: string; repaired: boolean } {
  let repaired = false;
  const parts = text.split(QUOTED).map((part, i) => {
    if (i % 2 === 1) return part;
    const fixed = repairLine(part, pack);
    if (fixed.repaired) repaired = true;
    return fixed.line;
  });
  return { line: parts.join(""), repaired };
}
