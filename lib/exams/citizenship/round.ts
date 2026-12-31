import type { Question } from "./question.ts";

/** A question as the quiz shows it: in one language, with the reader's own beside it where that is another. */
export type QuizText = { ask: string; right: string; wrong: readonly string[]; why: string };
export type QuizQuestion = QuizText & Pick<Question, "id" | "topic" | "source"> & { own?: QuizText };

/**
 * What this device remembers: how often in a row each question was right.
 * Knowledge of the country, not of a language, so it belongs to no course
 * (`course/stored.test.ts`).
 */
const KEY = "heidi.citizenship.v1";
export type Known = Readonly<Record<string, number>>;

export function decodeKnown(raw: string | null): Known {
  if (!raw) return {};
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, number] => Number.isInteger(entry[1]) && (entry[1] as number) >= 0));
  } catch {
    return {};
  }
}

export function readKnown(storage: Pick<Storage, "getItem">): Known {
  try {
    return decodeKnown(storage.getItem(KEY));
  } catch {
    return {};
  }
}

export function recordAnswer(storage: Pick<Storage, "getItem" | "setItem">, id: string, right: boolean): void {
  const known = readKnown(storage);
  try {
    storage.setItem(KEY, JSON.stringify({ ...known, [id]: right ? (known[id] ?? 0) + 1 : 0 }));
  } catch {
    // A full or blocked store only means the next round does not know what this one saw.
  }
}

/** The next round: what was missed first, then what was never seen, then what was right the fewest times; chance decides among equals. */
export function nextQuestions(questions: readonly QuizQuestion[], known: Known, count: number, random: () => number): QuizQuestion[] {
  const rank = (id: string) => (known[id] === undefined ? 1 : known[id] === 0 ? 0 : 1 + known[id]!);
  return questions
    .map((question) => ({ question, rank: rank(question.id), chance: random() }))
    .sort((a, b) => a.rank - b.rank || a.chance - b.chance)
    .slice(0, count)
    .map(({ question }) => question);
}
