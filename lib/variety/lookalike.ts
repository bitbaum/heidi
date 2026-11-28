import { check } from "./check.ts";
import type { VarietyPack, VarietyRule } from "./pack.ts";

/**
 * A line that LOOKS like the taught variety and is not: the same sentence
 * with one word in the written standard, or in a neighbouring dialect.
 *
 * WHY. The promise of this product is the right dialect, and the mistake a
 * learner cannot see is a line that is almost it: «Das isch nicht guet» in a
 * Zurich message, or the Bernese «nid» for «nöd». Every exercise so far
 * asked what a line MEANS. None asked the learner to tell the variety from
 * its look-alikes, which is the skill they need the day they write a message
 * themselves, and the thing no general chatbot or course trains.
 *
 * NOTHING IS INVENTED. A look-alike is made only from a rule the pack
 * already has, read backwards: where the pack says «nicht» in a Zurich line
 * is Standard German and the Zurich word is «nöd», a line with «nöd» has the
 * look-alike with «nicht»; where it says «nid» belongs elsewhere, the
 * look-alike with «nid». Each rule carries its source in the pack. And every
 * look-alike is run through the gate, which must REFUSE it: a variant the
 * check would pass is not a look-alike, and is dropped.
 *
 * One word changed per look-alike, so the three lines differ in exactly the
 * thing being learnt. Pure: a line and a pack in, lines out.
 */
export type Lookalike = {
  line: string;
  /** The word of the real line that was changed, and what it became. */
  from: string;
  to: string;
  /** `standard`: a word of the written standard. `dialect`: a form the pack places elsewhere, or does not write. */
  kind: "standard" | "dialect";
  /** Where the pack places the form («Bern», «Basel»), when its rule says. */
  origin?: string;
};

const ONE_WORD = /^\p{L}+$/u;

function withCaseOf(original: string, replacement: string): string {
  const first = original.charAt(0);
  return first === first.toUpperCase() && first !== first.toLowerCase() ? replacement.charAt(0).toUpperCase() + replacement.slice(1) : replacement;
}

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** Every look-alike of a line the pack's rules can make, each refused by the gate. */
export function lookalikes(line: string, pack: VarietyPack): Lookalike[] {
  // Only a line the gate itself accepts has look-alikes: the right answer must be right.
  if (check(line, pack, "dispreferred").findings.length > 0) return [];
  const out: Lookalike[] = [];
  const seen = new Set<string>();
  const rules: (readonly [VarietyRule, Lookalike["kind"]])[] = [
    ...(pack.leaks ?? []).map((rule) => [rule, "standard"] as const),
    ...pack.rules.map((rule) => [rule, "dialect"] as const),
  ];
  for (const [rule, kind] of rules) {
    if (typeof rule.match !== "string" || !rule.suggest || !ONE_WORD.test(rule.suggest) || !ONE_WORD.test(rule.match)) continue;
    const at = new RegExp(`(?<![\\p{L}])${rule.suggest}(?![\\p{L}])`, "iu").exec(line);
    if (!at) continue;
    const to = withCaseOf(at[0], rule.match);
    const made = line.slice(0, at.index) + to + line.slice(at.index + at[0].length);
    if (made === line || seen.has(made)) continue;
    // The gate must refuse it, or it is not a look-alike.
    if (check(made, pack, "dispreferred").findings.length === 0) continue;
    seen.add(made);
    out.push({ line: made, from: at[0], to, kind, ...(rule.origin && kind === "dialect" ? { origin: rule.origin } : {}) });
  }
  return out;
}

/**
 * Two look-alikes to set beside the real line: one from the written standard
 * and one from elsewhere where the line allows both, and on different words
 * where it can. Null when the line has fewer than two. Deterministic in `key`.
 */
export function lookalikePair(line: string, pack: VarietyPack, key: string): [Lookalike, Lookalike] | null {
  const all = lookalikes(line, pack).sort((a, b) => hash(`${key}:${a.line}`) - hash(`${key}:${b.line}`));
  if (all.length < 2) return null;
  const first = all.find((l) => l.kind === "dialect") ?? all[0]!;
  const rest = all.filter((l) => l !== first);
  const second =
    rest.find((l) => l.kind !== first.kind && l.from.toLowerCase() !== first.from.toLowerCase()) ??
    rest.find((l) => l.from.toLowerCase() !== first.from.toLowerCase()) ??
    rest.find((l) => l.kind !== first.kind) ??
    rest[0]!;
  return [first, second];
}
