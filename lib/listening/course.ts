import { siblingOf, type VarietyPack } from "../variety/pack.ts";
import { HEARD, LISTENING_SOURCES, type ListeningSource } from "./sources.ts";

/**
 * WHICH ROWS OF THE REGISTER A COURSE CAN SEND ITS LEARNER TO.
 *
 * The register is Swiss German-language media, and it was the same page in
 * every course: a Swiss French learner opened «radio, television and film in
 * dialect». A row now serves a course when every language heard in it
 * (`HEARD`, by what the row says is spoken) is the language the course
 * teaches or the sibling its learner already reads. For Zurich German that is
 * all of it: the dialect, the Standard German they have, and both. For Swiss
 * Standard German it is the rows confirmed as Standard German, and not the
 * ones that mix in dialect. For Swiss French, Swiss Italian and Romansh it is
 * nothing yet, and the page says so instead of listing another language.
 *
 * Read from language tags, never a course's name (`leak.test.ts`).
 */
export type Ear = {
  /** The taught language (`gsw`, `de`, `fr`). */
  target: string;
  /** The language a sibling course is learnt from, where it has one. */
  sibling?: string;
};

const primary = (tag: string) => tag.split("-")[0]!.toLowerCase();

export function earOf(pack: Pick<VarietyPack, "tag" | "bridges">): Ear {
  const sibling = siblingOf(pack);
  return { target: primary(pack.tag), ...(sibling ? { sibling: primary(sibling.tag) } : {}) };
}

/** Whether everything heard in the row is a language this learner learns or reads. */
export function serves(ear: Ear, source: Pick<ListeningSource, "spoken">): boolean {
  return HEARD[source.spoken].every((language) => language === ear.target || language === ear.sibling);
}

/** Whether the row is heard in the taught language, not only in the one the learner already has. */
export function inTarget(ear: Ear, source: Pick<ListeningSource, "spoken">): boolean {
  return HEARD[source.spoken].includes(ear.target);
}

/** The register's rows a course lists, in the register's order. */
export function sourcesFor(ear: Ear, sources: readonly ListeningSource[] = LISTENING_SOURCES): ListeningSource[] {
  return sources.filter((source) => serves(ear, source));
}

/**
 * Whether Standard German rows are the learner's target, and so belong among
 * the picks rather than after them (`Appetite.includeStandard`).
 */
export function teachesStandard(ear: Ear): boolean {
  return inTarget(ear, { spoken: "standard" });
}
