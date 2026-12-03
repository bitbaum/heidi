import { byHardness } from "./hardness.ts";
import type { Random } from "./random.ts";
import { subjectOf } from "./subject.ts";
import type { PracticeItem } from "./types.ts";

/**
 * THE ORDER OF THE QUESTIONS INSIDE A SITTING, once it is decided which ones
 * it holds.
 *
 * THE OWNER, 2026-12-03: "Can we change the order of the questions?" and "Can
 * we actually have questions sorted by difficulty?" Two orders, then:
 *
 *   shuffled   (the default) a fresh order every sitting: the same eight
 *              questions are not met in the same sequence twice, so the
 *              answer is not remembered by its place;
 *   hard       (`?order=hard`) hardest first (`byHardness`, the one number).
 *
 * Either way two constraints hold where they can:
 *
 *   - never the same kind twice in a row: eight multiple-choice questions in
 *     a row is how a person stops reading and starts matching the layout;
 *   - never two questions about the same subject (`subjectOf`) back to back:
 *     «Stimmt das?» on a line followed by building the same line gives the
 *     answer away.
 *
 * Greedy and stable: at each place the first remaining question (in the
 * shuffled or hardness order) that breaks neither rule is taken; when none
 * can, the subject rule is kept and the kind rule given up; when even that is
 * impossible, the next one as it comes. So `hard` stays as close to hardest
 * first as the rules allow, and a sitting that is all one kind is not refused.
 *
 * Pure. Without `random`, "shuffled" keeps the given order (tests, resumes).
 */
export type Order = "shuffled" | "hard";

export const ORDERS: readonly Order[] = ["shuffled", "hard"];

export function parseOrder(params: Record<string, string | string[] | undefined>): Order {
  const raw = params.order;
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  return value === "hard" ? "hard" : "shuffled";
}

/** Fisher–Yates with the sitting's seeded draw. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

type Arrangeable = Pick<PracticeItem, "id" | "kind" | "source">;

/** Whether `next` may follow `previous` under the rules, strictest first. */
function fits(previous: Arrangeable | undefined, next: Arrangeable, level: 0 | 1 | 2): boolean {
  if (!previous || level === 2) return true;
  if (subjectOf(previous) === subjectOf(next)) return false;
  return level === 1 || previous.kind !== next.kind;
}

/** The items placed one by one, each the first that keeps the rules (see above). */
export function spread<T extends Arrangeable>(items: readonly T[], before?: Arrangeable): T[] {
  const rest = [...items];
  const out: T[] = [];
  while (rest.length > 0) {
    const previous = out[out.length - 1] ?? before;
    let at = -1;
    // Look ahead once: a kind that holds more than half of what is left must
    // go now, or it ends the sitting as a run of itself.
    const counts = new Map<string, number>();
    for (const item of rest) counts.set(item.kind, (counts.get(item.kind) ?? 0) + 1);
    const [crowded, most] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]!;
    if (most > Math.floor(rest.length / 2) && crowded !== previous?.kind) {
      at = rest.findIndex((item) => item.kind === crowded && fits(previous, item, 1));
    }
    for (const level of [0, 1, 2] as const) {
      if (at !== -1) break;
      at = rest.findIndex((item) => fits(previous, item, level));
    }
    out.push(...rest.splice(at, 1));
  }
  return out;
}

/**
 * A sitting's questions in their order: shuffled or hardest first, then spread.
 *
 * CARDS KEEP THEIR OWN ORDER among themselves: a card run is the most-heard
 * words first (`CardItem.order`, `planSession`), and a new learner meeting
 * «Dachboden» before «nöd» is the defect that ordering fixed. They still take
 * shuffled places among the other questions.
 */
export function arrange<T extends Arrangeable>(items: readonly T[], { order = "shuffled", random }: { order?: Order; random?: Random } = {}): T[] {
  if (order === "hard") return spread(byHardness(items));
  if (!random) return spread(items);
  const mixed = shuffle(items, random);
  const cards = items.filter((item) => item.kind === "card");
  return spread(mixed.map((item) => (item.kind === "card" ? cards.shift()! : item)));
}

/** Back to back about the same subject, or the same kind, in a sequence: what the rules above count. */
export function clashes(items: readonly Arrangeable[]): { subject: number; kind: number } {
  let subject = 0;
  let kind = 0;
  for (let i = 1; i < items.length; i++) {
    if (subjectOf(items[i - 1]!) === subjectOf(items[i]!)) subject++;
    if (items[i - 1]!.kind === items[i]!.kind) kind++;
  }
  return { subject, kind };
}
