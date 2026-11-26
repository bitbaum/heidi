import { holds } from "../practice/mastered.ts";
import type { LearnerModel } from "../practice/model.ts";
import type { SituationStrength } from "../practice/situation-strength.ts";

/**
 * «Wo stehe ich?» — the course as a short map, from the learner's own record.
 *
 * IN TERMS OF THE MATERIAL, never of the person (HEIDI.md §8). A situation
 * has a denominator, so "4 of 20 started" may be said; a learner has none, so
 * there is no level and no percentage here. Every figure is a count of things
 * that exist: situations, words, grammar topics, lessons, takes.
 *
 * NO LIST OF WHAT HAS NOT BEEN STARTED. A row appears once it has something
 * true to say — except reading, which is offered as a way in from the start
 * because nothing else on the page leads to the shelf. Twenty situations of which seventeen say "not started" was the
 * page reported as overwhelming; a row that reads «0» is the same message in
 * fewer words.
 *
 * Pure. The page passes what it read from the device.
 */
export type MapRow =
  | { id: "situations"; started: number; holding: number; total: number }
  | { id: "words"; met: number; holding: number }
  | { id: "grammar"; met: number; holding: number }
  | { id: "listening"; done: number; begun: number }
  | { id: "speaking"; takes: number }
  | { id: "reading"; read: number; total: number };

export type MapSources = {
  strengths: readonly SituationStrength[];
  model: LearnerModel;
  /** Listening lessons of this course on this device. */
  lessons: readonly { done: boolean }[];
  /** Speaking takes of this course on this device. */
  takes: number;
  /** Texts read at least once, of the texts on the shelf. Absent where a course has none. */
  reading?: { read: number; total: number };
};

export function courseMap(s: MapSources): MapRow[] {
  const rows: MapRow[] = [];

  const started = s.strengths.filter((x) => x.standing !== "new").length;
  // "Holding" is what the situation page calls steady or sure: two thirds of its lines held.
  const holding = s.strengths.filter((x) => x.standing === "steady" || x.standing === "sure").length;
  if (started > 0) rows.push({ id: "situations", started, holding, total: s.strengths.length });

  const words = Object.values(s.model.words).filter((t) => t.asked > 0);
  if (words.length > 0) rows.push({ id: "words", met: words.length, holding: words.filter(holds).length });

  const topics = Object.values(s.model.topics).filter((t) => t.asked > 0);
  if (topics.length > 0) rows.push({ id: "grammar", met: topics.length, holding: topics.filter(holds).length });

  const done = s.lessons.filter((l) => l.done).length;
  if (s.lessons.length > 0) rows.push({ id: "listening", done, begun: s.lessons.length - done });

  if (s.takes > 0) rows.push({ id: "speaking", takes: s.takes });

  // The one row shown before anything was done: reading has no other door
  // on this page, and "0 read" is not what it says — the view offers the
  // shelf instead («Texte lesen · 44 Texte, die leichtesten zuerst»).
  if (s.reading && s.reading.total > 0) rows.push({ id: "reading", ...s.reading });

  return rows;
}

/** What the learner model says was answered, by what it was about: the input `usage.ts` needs. */
export function answersIn(model: LearnerModel): { situations: number; words: number; grammar: number } {
  const asked = (axis: Record<string, { asked: number }>) => Object.values(axis).reduce((n, t) => n + t.asked, 0);
  return { situations: asked(model.scenes), words: asked(model.groups), grammar: asked(model.topics) };
}
