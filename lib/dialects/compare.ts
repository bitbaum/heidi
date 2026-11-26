import { CELLS, DIALECTS, ITEMS, RECOGNISE, REFERENCE, cell, isClue, type Cell, type DialectId, type ItemId } from "./register.ts";
import { compareCells, narrowWith, type Clue, type Narrowed, type Row } from "./pure.ts";

export { mark } from "./pure.ts";
export type { Clue, Marked, Narrowed, Row } from "./pure.ts";

/**
 * Two dialects side by side, and which dialect a listener is hearing — the
 * register's cells run through the arithmetic of `pure.ts`.
 *
 * Nothing here knows a form: a row, a highlighted letter and a narrowed area
 * are all computed from cells that carry their own source.
 */
export const compare = (left: DialectId, right: DialectId): Row[] => compareCells(CELLS, ITEMS, left, right);

/**
 * Every tickable clue, built from the register: the headline form of each
 * area, once. A variant («nid» around Winterthur) is not offered as a chip of
 * its own, but an area that has it as a variant still counts as fitting.
 *
 * A form that every area shares tells a listener nothing and is left out.
 */
export const CLUES: readonly Clue[] = ITEMS.filter(isClue).flatMap((item) => {
  const all = CELLS.filter((c) => c.item === item);
  const known = all.filter((c) => c.form !== null);
  const unknown = all.filter((c) => c.form === null).map((c) => c.dialect);
  const headlines = [...new Set(known.map((c) => c.form as string))];
  return headlines
    .map((form) => ({
      id: `${item}:${form}`,
      item,
      form,
      dialects: known.filter((c) => c.form === form || c.also.some((v) => v.form === form)).map((c) => c.dialect),
      unknown,
    }))
    .filter((c) => c.dialects.length < known.length);
});

export const narrow = (ids: readonly string[]): Narrowed => narrowWith(CLUES, DIALECTS, REFERENCE, ids);

/**
 * The rows an area's profile shows: its form of each item it is recognised
 * by, beside the taught area's form of the same item.
 */
export function recogniseRows(dialect: DialectId): { item: ItemId; theirs: Cell; ours: Cell }[] {
  return (RECOGNISE[dialect] ?? []).map((item) => ({ item, theirs: cell(item, dialect), ours: cell(item, REFERENCE) }));
}

/** Whether an area is compared at all: only the areas the register covers are. */
export const isCompared = (dialect: string): boolean => DIALECTS.includes(dialect);
