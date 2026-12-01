// `siblingOf` lives in pack.ts, where the prompt already imports it from. A
// second copy here was a straight duplicate — two answers to "which bridge do
// we mean" that could drift apart.
import { siblingOf, type VarietyPack, type VarietyRule } from "./pack.ts";

export { siblingOf };

/**
 * The bridge Heidi can also WRITE in, as opposed to merely translate from.
 *
 * A pack's bridges are ranked, and the first `sibling` is the one close enough
 * that correspondences are computed from it. For Zurich that is Swiss Standard
 * German, and it is not a coincidence that the same variety is the one worth
 * producing: it is the written half of a diglossic pair. Dialect is what is
 * spoken and written informally; Swiss Standard German is what an email to a
 * landlord, a doctor or an employer is written in.
 *
 * Kept as its own module rather than inlined at the call sites so that "which
 * bridge do we claim to produce, and what are the rules for it" is answered in
 * exactly one place. A second pack picks its own sibling and gets the same
 * behaviour with no code change — the same discipline the rest of `lib/variety`
 * already enforces.
 */

/**
 * The gate for that bridge, or nothing.
 *
 * An empty list means "we make no checkable claim about this variety", and the
 * callers treat that as a reason NOT to offer it rather than a reason to offer
 * it unchecked. Shipping a line labelled Swiss Standard German that nothing
 * verified is exactly the overclaim the target gate exists to prevent.
 */
export function bridgeRules(pack: VarietyPack): readonly VarietyRule[] {
  return siblingOf(pack)?.rules ?? [];
}

/** Whether this pack can offer its sibling as an output at all. */
export function canWriteBridge(pack: VarietyPack): boolean {
  return bridgeRules(pack).length > 0;
}

/**
 * A text in the bridge with the bridge's own certain fixes put in: every rule
 * that names its replacement («ß» → «ss», a Germany word → the Swiss one).
 * For a whole text the reader asked to have in the written standard, where
 * there is no line to refuse and ask again for: the rules are certain by
 * construction (see `rules` above), so they are applied rather than shown.
 */
export function repairBridge(text: string, pack: VarietyPack): string {
  let out = text;
  for (const rule of bridgeRules(pack)) {
    if (!rule.suggest) continue;
    const suggest = rule.suggest;
    const pattern =
      typeof rule.match === "string"
        ? new RegExp(`(?<!\\p{L})${rule.match.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "giu")
        : new RegExp(rule.match.source, rule.match.flags.includes("g") ? rule.match.flags : `${rule.match.flags}g`);
    out = out.replace(pattern, (found) => {
      const first = found.charAt(0);
      return first !== first.toLowerCase() && suggest.charAt(0) !== suggest.charAt(0).toUpperCase()
        ? suggest.charAt(0).toUpperCase() + suggest.slice(1)
        : suggest;
    });
  }
  return out;
}
