import type { Locale } from "../../i18n/locales.ts";
import type { Texts } from "../../i18n/hand-written.ts";
import type { IndustryId } from "../industries/names.ts";
import type { GoalKind } from "../../domain/profile/goal.ts";
import type { LessonFocus } from "../../domain/paths/path.ts";
import type { DomainWords, Reason, SceneWords } from "../pack.ts";

/**
 * A MOMENT: a situation of life in Switzerland, apart from any language it is
 * lived in. An interview at a care home is the same moment in French and in
 * English: who is there, what the learner wants from it, what is practised.
 *
 * WHY IT IS APART FROM THE LINES. A situation used to be written five times in
 * five files per course: lines, titles, goal, role play, path. The course's
 * share is only the first. Everything here is written once, in every
 * interface language, and every course that writes lines for the moment
 * (`lib/situations/scripts/<course>/`) gets the title, the goal, the role play
 * and its place on the shared paths with them. So another language to learn is
 * lines, another interface language is one more text per moment, and another
 * country is a list of its own moments.
 *
 * How to write one: `docs/engineering/situations.md`.
 */
export type Moment = {
  id: string;
  /** The heading it stands under (`DOMAINS`, `domains.ts`). */
  domain: string;
  reasons: readonly Reason[];
  /** Its title and the one line on what happens, in every interface language. */
  words: Readonly<Record<Locale, SceneWords & { scene: string }>>;
  /** What the learner can do after it. */
  goal: Explained;
  focus: LessonFocus;
  /** The moment it builds on, where the course has both. */
  after?: string;
  /** The task for a conversation: who the learner is, what they want, what may go wrong. */
  rolePlay: Explained;
};

/** Written for every reader; Swiss German readers read the German (`READS_WHEN_UNWRITTEN`). */
export type Explained = Texts & Readonly<Record<Exclude<Locale, "gsw">, string>>;

export type MomentDomain = { id: string; words: Readonly<Record<Locale, DomainWords>> };

/** A path over moments: every course that has at least `ENOUGH` of its lessons gets it. */
export type MomentPath = {
  id: string;
  title: Explained;
  reasons: readonly Reason[];
  /** The industry it is for: chosen for whoever says they work there. */
  roles?: readonly IndustryId[];
  /** The dated goal it prepares for: an exam path says `exam`. */
  goals?: readonly GoalKind[];
  /** The moment it is about: a course without lines for it has no such path, however many of the others it has. */
  needs?: string;
  lessons: readonly string[];
  /** The task at the path's end. */
  checkpoint: Explained;
};

export const word = (title: string, scene: string) => ({ title, scene });
