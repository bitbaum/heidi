import type { VarietyPack } from "./pack.ts";
import type { Authored } from "./authored.ts";
import type { ReadingPack } from "./reading.ts";
import type { Guided } from "./guided.ts";
import type { Interest } from "../listening/interests.ts";
import type { WordField } from "../domain/interests/fields.ts";
import type { CultureRecord } from "../culture/records.ts";
import type { CourseBand } from "../course/bands.ts";
import type { DebateDeck } from "../domain/debate/cards.ts";
import { ZURICH_CONTENT } from "./packs/gsw-zh-content.ts";
import { SWISS_STANDARD_CONTENT } from "./packs/de-ch-content.ts";
import { SWISS_ITALIAN_CONTENT } from "./packs/it-ch-content.ts";
import { SWISS_FRENCH_CONTENT } from "./packs/fr-ch-content.ts";
import { ENGLISH_CONTENT } from "./packs/en-content.ts";
import { ROMANSH_CONTENT } from "./packs/rm-content.ts";
import type { WarmupLadder } from "../domain/warmup/ladder.ts";

/**
 * A course's CONTENT beyond its pack, by pack tag: the one place a new
 * course's lessons, questions, reading and word fields are registered.
 *
 * WHY ONE REGISTRY. Four modules (`guided`, `authored`, `reading`, `fields`)
 * each held their own one-entry map with Zurich's tag in it, and `guided`
 * re-exported Zurich's constants outright, so a second course needed four
 * engine edits and its guided path could not exist at all (scale audit
 * 2026-12-14, blocker #2). Now each pack bundles its content in one file
 * (`packs/<pack>-content.ts`) and is added to `SHIPPED_CONTENT` once, beside
 * `SHIPPED_PACKS`; the four modules only ask `contentFor`.
 *
 * Kept apart from `active.ts` on purpose: `VARIETY` reaches the browser, and
 * a course's reading texts and question banks must not ride along with it.
 *
 * A part a pack has not written is absent, and each module answers with its
 * own empty value: a course with no reading yet has no reading, never
 * another course's.
 */
export type PackContent = {
  /** The `tag` of the variety pack this content belongs to. */
  tag: string;
  guided?: Guided;
  authored?: Authored;
  reading?: ReadingPack;
  fields?: Partial<Record<Interest, WordField>>;
  /** Culture content records (S07, `culture/records.ts`). */
  culture?: readonly CultureRecord[];
  /** The course's level bands, as capabilities with their scenes (`lib/course/bands.ts`, L10). */
  bands?: readonly CourseBand[];
  /** Debate cards (I03, `domain/debate/cards.ts`): statements on the learner's interests, in the course's language. */
  debates?: DebateDeck;
  /** The warm-up's questions from gentle to between-the-lines, by id of the course's bank (`domain/warmup/ladder.ts`). */
  warmup?: WarmupLadder;
};

/** Every pack's content this build ships. A test holds it to `SHIPPED_PACKS`. */
export const SHIPPED_CONTENT: readonly PackContent[] = [ZURICH_CONTENT, SWISS_STANDARD_CONTENT, SWISS_ITALIAN_CONTENT, SWISS_FRENCH_CONTENT, ROMANSH_CONTENT, ENGLISH_CONTENT];

const NONE: PackContent = { tag: "" };

export function contentFor(pack: Pick<VarietyPack, "tag">, shipped: readonly PackContent[] = SHIPPED_CONTENT): PackContent {
  return shipped.find((c) => c.tag === pack.tag) ?? NONE;
}
