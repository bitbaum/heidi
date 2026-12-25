import type { NearMissTables } from "../pack.ts";
import { ENGLISH_GLOSS } from "./english-gloss.ts";
import { GERMAN_GLOSS } from "./german-gloss.ts";
import { READER_TABLES } from "./near-miss-readers.ts";

/**
 * The tables that turn one thing in a sentence, by the language of the
 * SENTENCE (`near-miss.ts`): the ones the courses already have for their
 * bridge, here for a reader whose meanings are glosses in that language.
 * A language joins by naming its bridge, or, where it only explains, with a
 * table in `near-miss-readers.ts`.
 */
const TABLES: Readonly<Record<string, NearMissTables | undefined>> = {
  ...READER_TABLES,
  ...Object.fromEntries([GERMAN_GLOSS, ENGLISH_GLOSS].map((bridge) => [bridge.tag, bridge.grammar?.nearMiss])),
};

export function nearMissTablesFor(language: string | null): NearMissTables | undefined {
  return language === null ? undefined : TABLES[language];
}
