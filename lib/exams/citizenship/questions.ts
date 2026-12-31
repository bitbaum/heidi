import { DEMOCRACY_QUESTIONS } from "./democracy.ts";
import { EVERYDAY_QUESTIONS } from "./everyday.ts";
import { GEOGRAPHY_QUESTIONS } from "./geography.ts";
import { HISTORY_QUESTIONS } from "./history.ts";
import { RIGHTS_QUESTIONS } from "./rights.ts";
import { STATE_QUESTIONS } from "./state.ts";
import type { Question } from "./question.ts";

/** Every question, in the order of the topics. */
export const QUESTIONS: readonly Question[] = [
  ...STATE_QUESTIONS,
  ...DEMOCRACY_QUESTIONS,
  ...RIGHTS_QUESTIONS,
  ...HISTORY_QUESTIONS,
  ...GEOGRAPHY_QUESTIONS,
  ...EVERYDAY_QUESTIONS,
];

const BY_ID = new Map(QUESTIONS.map((question) => [question.id, question]));

export function questionById(id: string): Question | undefined {
  return BY_ID.get(id);
}
