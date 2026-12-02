import type { PracticeItem } from "./types.ts";

/**
 * How the learner likes to answer: by CHOOSING among options, or by TYPING.
 *
 * THE OWNER, 2026-12-01: "typing it … or picking the right answer. And that
 * should be easy switch … Encourage people to put effort, but leave the door
 * open." And the practice plan (step 2): one switch on the question, remembered
 * across sittings; choosing stays the default; typing earns more.
 *
 * WHY TYPING EARNS MORE. Producing an answer is remembered better than
 * recognising one (the generation effect; meta-analysis, Bertsch et al. 2007,
 * https://doi.org/10.3758/BF03193441), and recalling a word's form is the
 * hardest of the four ways of knowing it (Laufer & Goldstein 2004,
 * https://doi.org/10.1111/j.0023-8333.2004.00260.x). A typed answer is
 * recorded as typed (`stats.ts`), and the scheduler can weigh it.
 *
 * WHAT THE SWITCH CHANGES, AND WHY NOT MORE. The kinds already say how they
 * are answered (`kinds/`), and practice has its modes — a sitting that mixed
 * tapping and typing every third question is the complaint `mode.ts` was built
 * to end. So the switch does not turn a tap question into a text field: it
 * chooses, for each WORD that has both, which of its two questions is asked —
 * «what does it mean?» (`meaning:<word>`, chosen) or «write it in Zurich
 * German» (`translate:word:<word>`, the word's sentence, typed and compared by
 * the learner, never graded: §6). A flip in the middle of a sitting swaps the
 * questions still ahead, one for one, so the sitting keeps its length and its
 * place.
 */
export type Habit = "choose" | "type";

export const DEFAULT_HABIT: Habit = "choose";

/** A stored habit, from the JSON text a course store hands its decoder. */
export function decodeHabit(raw: string): Habit | null {
  try {
    const value: unknown = JSON.parse(raw);
    return value === "choose" || value === "type" ? value : null;
  } catch {
    return null;
  }
}

const MEANING = "meaning:";
const WRITE = "translate:word:";

/** The other question about the same word, for an id that has one form. */
export function counterpartId(id: string): string | null {
  if (id.startsWith(MEANING)) return WRITE + id.slice(MEANING.length);
  if (id.startsWith(WRITE)) return MEANING + id.slice(WRITE.length);
  return null;
}

/** Whether a question is the form the habit does NOT want, for a word that has both. */
function unwanted(item: Pick<PracticeItem, "id">, habit: Habit): boolean {
  return habit === "type" ? item.id.startsWith(MEANING) : item.id.startsWith(WRITE);
}

/**
 * The questions from `from` on, each swapped for its counterpart when the
 * habit wants the other form and the pool has it. Questions before `from`
 * (answered, or on screen) are left as they are; nothing is added or dropped,
 * and a counterpart already in the sitting is not seated twice.
 */
export function withHabit(session: readonly PracticeItem[], from: number, habit: Habit, pool: ReadonlyMap<string, PracticeItem>): PracticeItem[] {
  const seated = new Set(session.map((item) => item.id));
  return session.map((item, index) => {
    if (index < from || !unwanted(item, habit)) return item;
    const other = counterpartId(item.id);
    const swap = other ? pool.get(other) : undefined;
    if (!swap || seated.has(swap.id)) return item;
    seated.add(swap.id);
    return swap;
  });
}

/**
 * For the questions a sitting may seat, the other form of each word that has
 * one, from the whole published pool. Sent with the sitting, so a flip can
 * swap without the page knowing every question there is.
 */
export function counterpartsOf(items: readonly PracticeItem[], all: readonly PracticeItem[]): PracticeItem[] {
  const byId = new Map(all.map((item) => [item.id, item]));
  const own = new Set(items.map((item) => item.id));
  const out: PracticeItem[] = [];
  for (const item of items) {
    const other = counterpartId(item.id);
    const found = other && !own.has(other) ? byId.get(other) : undefined;
    if (found) out.push(found);
  }
  return out;
}
