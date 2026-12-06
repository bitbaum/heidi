import type { PracticeItem } from "./types.ts";

/**
 * How the learner likes to answer: by CHOOSING among options, by TAPPING the
 * words of the sentence into place, or by TYPING it.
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
 *
 * THREE, NOT TWO (the owner, 2026-12-03: "If they don't feel like typing, can
 * they just click and then some words appear … and throw it into that
 * bucket?"). A learner must never be forced to type, so the word's sentence
 * can also be built from tiles: its own words, shuffled, with a few real
 * Zurich words that are not in it (`tiles.ts`). «Antippen» and «Tippen» ask
 * the same question — the word's sentence — and differ only in how it is
 * answered; «Wählen» asks the meaning. Tiles are marked by the machine,
 * because they can only rebuild the course's own spelling; typing stays the
 * learner's to mark (§6).
 */
/*
 * NO SCREEN DRAWS THIS SWITCH ANY MORE (G, 2026-12-06: "what is that thing on
 * top that says choose, build it, write? I don't understand"). Heidi picks the
 * way per question from the learner's record (`ladder.ts`). The stored habit
 * is still read back by its store, so a browser that wrote one keeps a valid
 * record; nothing decides anything from it.
 */
export type Habit = "choose" | "tap" | "type";

/** Every habit, in the order the switch shows them. */
export const HABITS: readonly Habit[] = ["choose", "tap", "type"];

export const DEFAULT_HABIT: Habit = "choose";

/**
 * A stored habit, from the JSON text a course store hands its decoder. The two
 * values written before «tap» existed read back unchanged.
 */
export function decodeHabit(raw: string): Habit | null {
  try {
    const value: unknown = JSON.parse(raw);
    return value === "choose" || value === "tap" || value === "type" ? value : null;
  } catch {
    return null;
  }
}

/**
 * Whether the way of answering changes the TASK, so the switch is worth showing.
 *
 * Only where it does: a word's meaning (choose it) or its sentence (build or
 * write it), a gap to fill, an article to write out. NEVER on a true/false
 * item, a spotting item, a listening item or a reply — there the three ways
 * are the same tap, and a switch is noise (owner, 2026-12-05: "what Antippen
 * Tippen doing there. why. in this question?"). The conjugation drill draws
 * its own switch (`conjugation.tsx`), so it is not listed here.
 */
export function modeMatters(item: Pick<PracticeItem, "id" | "kind">): boolean {
  switch (item.kind) {
    case "translate":
    case "cloze":
    case "article":
      return true;
    case "meaning":
      return counterpartId(item.id) !== null;
    default:
      return false;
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
  return habit === "choose" ? item.id.startsWith(WRITE) : item.id.startsWith(MEANING);
}

/** How a sentence question is answered under a habit: the field only when typing was chosen. */
export function sentenceHow(habit: Habit): "tap" | "type" {
  return habit === "type" ? "type" : "tap";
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
