import { knowing, type KinOf } from "../vocabulary/distance.ts";
import type { PracticeItem } from "./types.ts";

/**
 * The questions as THIS learner meets them: a word they have from another
 * language they know is level 1 for them, and one that language misleads on
 * is level 3 (`knowing`).
 *
 * WHY HERE AND NOT WHERE LEVELS ARE MADE. A level is stamped once, on the
 * server, for everybody (`levels.ts`): how far the item is from the sibling
 * language. Which other languages somebody knows is in their browser and
 * differs per person, so it is applied to the pool there, before a sitting
 * is planned. Everything downstream (the order, the difficulty aimed at, the
 * level-1 questions that stop coming back) then reads one level and needs no
 * second rule.
 *
 * Only an item that is ABOUT one word moves. A scene line containing «Velo»
 * keeps its measured level: one known word in a sentence does not make the
 * sentence known.
 *
 * With nothing known, or no kin in the pack, the SAME array comes back.
 */
export function tailorToKnown<T extends PracticeItem>(
  items: readonly T[],
  kin: Readonly<Record<string, KinOf>>,
  known: readonly string[],
  /** The words the sibling language itself misleads on: level 3 already, and they stay there. */
  traps: ReadonlySet<string> = new Set(),
): readonly T[] {
  if (known.length === 0) return items;
  let changed = false;
  const next = items.map((item) => {
    const source = item.source;
    if (source.kind !== "word") return item;
    const level = knowing(source.level, kin[source.word], known, traps.has(source.word)).level;
    if (level === source.level) return item;
    changed = true;
    return { ...item, source: { ...source, level } } as T;
  });
  return changed ? next : items;
}
