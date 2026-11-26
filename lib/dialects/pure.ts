import type { Cell, DialectId, ItemId } from "./register.ts";

/**
 * The arithmetic of the dialects page, with no data in it.
 *
 * Kept apart from `compare.ts` so the two client components can import it:
 * that file reads the register, the register reads the pack, and a browser
 * has no use for three thousand lines of course material to mark one letter.
 * Everything here takes its cells and clues as arguments.
 */

/** A word cut around the part that differs from another word. */
export type Marked = readonly [before: string, changed: string, after: string];

/**
 * Where two forms part company: the shared start, the differing middle, the
 * shared end. `Chind` against `Ching` marks the last letter of each, which is
 * the sound a listener has to catch. Case is ignored for the comparison and
 * kept in the output.
 */
export function mark(a: string, b: string): { a: Marked; b: Marked } {
  const la = a.toLowerCase();
  const lb = b.toLowerCase();
  let start = 0;
  while (start < la.length && start < lb.length && la[start] === lb[start]) start++;
  let end = 0;
  while (end < la.length - start && end < lb.length - start && la[la.length - 1 - end] === lb[lb.length - 1 - end]) end++;
  const cut = (word: string): Marked => [word.slice(0, start), word.slice(start, word.length - end), word.slice(word.length - end)];
  return { a: cut(a), b: cut(b) };
}

export type Row = {
  item: ItemId;
  left: Cell;
  right: Cell;
  /** `unknown` when either side is «nicht belegt»: no claim either way. */
  verdict: "same" | "different" | "unknown";
  marked?: { left: Marked; right: Marked };
};

/** Every item for two dialects, with the difference marked where there is one. */
export function compareCells(cells: readonly Cell[], items: readonly ItemId[], left: DialectId, right: DialectId): Row[] {
  const at = (item: ItemId, dialect: DialectId) => cells.find((c) => c.item === item && c.dialect === dialect) as Cell;
  return items.map((item) => {
    const l = at(item, left);
    const r = at(item, right);
    if (l.form === null || r.form === null) return { item, left: l, right: r, verdict: "unknown" as const };
    if (l.form === r.form) return { item, left: l, right: r, verdict: "same" as const };
    const m = mark(l.form, r.form);
    return { item, left: l, right: r, verdict: "different" as const, marked: { left: m.a, right: m.b } };
  });
}

/** Something a listener may have noticed: one form of one item. */
export type Clue = {
  id: string;
  item: ItemId;
  form: string;
  /** The areas whose cell shows this form, as the headline or as a variant. */
  dialects: readonly DialectId[];
  /** The areas the register has no form for: the clue says nothing about them. */
  unknown: readonly DialectId[];
};

export type Narrowed = {
  /**
   * `none`      nothing ticked yet
   * `one`       every clue fits exactly one area
   * `several`   every clue fits these areas, and more than one of them
   * `conflict`  no area fits every clue: mixed speech, or an area not listed
   */
  status: "none" | "one" | "several" | "conflict";
  /** Best first. On a conflict: the areas that fit the most clues. */
  dialects: readonly DialectId[];
  /** Per ticked clue, the areas it points to — the reasoning, shown as is. */
  reasons: readonly Clue[];
  /** Whether the taught variety is still among the candidates. */
  zurich: boolean;
};

/**
 * Narrow the area from the clues a listener ticked.
 *
 * An area stays in while no ticked clue speaks against it. An empty cell does
 * not speak against anything — «nicht belegt» is not «not said there» — but an
 * area is only ever named when at least one clue positively fits it.
 */
export function narrowWith(clues: readonly Clue[], dialects: readonly DialectId[], reference: DialectId, ids: readonly string[]): Narrowed {
  const reasons = clues.filter((c) => ids.includes(c.id));
  if (reasons.length === 0) return { status: "none", dialects: [], reasons, zurich: false };

  const fits = (d: DialectId) => reasons.filter((c) => c.dialects.includes(d)).length;
  const open = (d: DialectId) => reasons.every((c) => c.dialects.includes(d) || c.unknown.includes(d));

  const candidates = dialects.filter((d) => open(d) && fits(d) > 0).sort((x, y) => fits(y) - fits(x));
  if (candidates.length > 0) {
    return { status: candidates.length === 1 ? "one" : "several", dialects: candidates, reasons, zurich: candidates.includes(reference) };
  }
  const best = Math.max(...dialects.map(fits));
  const most = dialects.filter((d) => fits(d) === best && best > 0);
  return { status: "conflict", dialects: most, reasons, zurich: most.includes(reference) };
}
