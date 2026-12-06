import type { VarietyPack } from "../../../variety/pack.ts";

/**
 * The pack's fields of meaning (`VarietyPack.semanticFields`), read the other
 * way: each headword, lowercased, to the one field it is in. A word question
 * draws its wrong options from the word's own field only (`question.ts`,
 * `pick.ts`), so no option is an unrelated word.
 */
const cache = new WeakMap<object, ReadonlyMap<string, string>>();

export function fieldsOf(pack: Pick<VarietyPack, "semanticFields">): ReadonlyMap<string, string> {
  const fields = pack.semanticFields;
  if (!fields) return new Map();
  const hit = cache.get(fields);
  if (hit) return hit;
  const out = new Map<string, string>();
  for (const [field, words] of Object.entries(fields)) for (const word of words) out.set(word.trim().toLowerCase(), field);
  cache.set(fields, out);
  return out;
}

/** The field a word is in, or undefined when the pack puts it in none. */
export function fieldOf(pack: Pick<VarietyPack, "semanticFields">, word: string): string | undefined {
  return fieldsOf(pack).get(word.trim().toLowerCase());
}

/**
 * The field's extra wrong meanings, in the bridge language (`VarietyPack.fieldDecoys`):
 * offered only as a wrong option of a gsw → reader meaning question.
 */
export function decoysOf(pack: Pick<VarietyPack, "fieldDecoys">, field: string): readonly string[] {
  return pack.fieldDecoys?.[field] ?? [];
}
