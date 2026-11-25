import { recapOf } from "./answer.ts";
import type { LearnerModel } from "./model.ts";
import type { PracticeItem } from "./types.ts";

/**
 * What the end of a sitting can truthfully say beyond three counts.
 *
 * The summary used to be "8 asked, 6 first time, 2 again" and a restart
 * button: true, and nothing to look at. The owner's report was that practice
 * is "not that interesting". The honest material was already there — which
 * questions were NEW to this learner, what one of them said, and how much of
 * the course they have met — so this reads it out. No points, no score: every
 * figure is a count of the learner's own answers against a count of what the
 * course holds.
 *
 * Pure. The plan says which ids were new (`Plan.fresh`, `Plan.beyond`); the
 * model says what has been met (`model.ts`).
 */

/** What a course holds, as the two things a learner can count themselves through. */
export type Catalog = { words: readonly string[]; scenes: readonly string[] };

/** Read once on the server from the published items. */
export function catalogOf(items: readonly PracticeItem[]): Catalog {
  const words = new Set<string>();
  const scenes = new Set<string>();
  for (const item of items) {
    if (item.source.kind === "word") words.add(item.source.word);
    if (item.source.kind === "situation") scenes.add(item.source.scene);
  }
  return { words: [...words], scenes: [...scenes] };
}

/**
 * How far through the course: words answered about at least once, and scenes
 * with at least one answered line — out of the totals. "Met", not "known":
 * the model counts askings, and the label says exactly that.
 */
export function courseProgress(
  model: LearnerModel,
  catalog: Catalog,
): { words: { n: number; total: number }; scenes: { n: number; total: number } } {
  const met = (ids: readonly string[], axis: "words" | "scenes") =>
    ids.filter((id) => (model[axis][id]?.asked ?? 0) > 0).length;
  return {
    words: { n: met(catalog.words, "words"), total: catalog.words.length },
    scenes: { n: met(catalog.scenes, "scenes"), total: catalog.scenes.length },
  };
}

/**
 * What an item said, as a pair that is TRUE read on its own: the dialect and
 * what it means. `recapOf` serves the list of misses, where a gap's word may
 * stand beside its whole sentence's meaning; a summary line reading
 * «scho» means «Excuse me, is it your turn already?» would teach something
 * false. So a word shown beside a sentence keeps only the word, and a card
 * is read by its direction.
 */
export function pairOf(item: PracticeItem): { dialect: string; german?: string } {
  if (item.kind === "card") {
    return item.direction === "recognise" ? { dialect: item.prompt, german: item.answer } : { dialect: item.answer, german: item.prompt };
  }
  const recap = recapOf(item);
  return item.kind === "cloze" || item.kind === "pick" ? { dialect: recap.dialect } : recap;
}

type Outcomes = readonly { id: string; outcome: string }[];

/** The first answer each question got in this sitting. */
function firstAnswers(outcomes: Outcomes): Map<string, string> {
  const first = new Map<string, string>();
  for (const { id, outcome } of outcomes) if (!first.has(id)) first.set(id, outcome);
  return first;
}

/** The most new things a summary names: a list to glance at, not to study. */
export const NEW_SHOWN = 4;

/**
 * The new questions of the sitting that were actually answered, as what they
 * said: the dialect and, where there is one, its meaning. Skipped ones are
 * left out — a question passed over was not met.
 */
export function newlyMet(
  session: readonly PracticeItem[],
  outcomes: Outcomes,
  fresh: readonly string[],
): { id: string; dialect: string; german?: string }[] {
  const first = firstAnswers(outcomes);
  const isNew = new Set(fresh);
  const out: { id: string; dialect: string; german?: string }[] = [];
  for (const item of session) {
    if (out.some((entry) => entry.id === item.id) || !isNew.has(item.id)) continue;
    const outcome = first.get(item.id);
    if (!outcome || outcome === "skipped") continue;
    const recap = pairOf(item);
    // A board of several pairs has no one line to quote.
    if (!recap.dialect || recap.dialect.includes(" · ")) continue;
    out.push({ id: item.id, ...recap });
  }
  return out;
}

/** The longest line a takeaway quotes: a sentence to remember, not a paragraph. */
export const TAKEAWAY_LENGTH = 60;

/**
 * ONE thing to take away, as a sentence: «Proscht» means «Prost». A new
 * question the learner got right first, else any new one, else one they
 * missed — with both halves present, because half a sentence teaches nothing.
 */
export function takeaway(
  session: readonly PracticeItem[],
  outcomes: Outcomes,
  fresh: readonly string[],
): { dialect: string; german: string } | null {
  const first = firstAnswers(outcomes);
  const sentence = (entry: { dialect: string; german?: string }) =>
    entry.german && entry.dialect.length <= TAKEAWAY_LENGTH ? { dialect: entry.dialect, german: entry.german } : null;
  // The furthest from German first: «Wiiss oder rot?» means «Weiss oder rot?»
  // is true and nothing to take away while the sitting also met «öppis».
  const levelOf = new Map(session.map((item) => [item.id, item.source.level ?? 0]));
  const met = newlyMet(session, outcomes, fresh)
    .filter((entry) => sentence(entry) !== null)
    .sort((a, b) => (levelOf.get(b.id) ?? 0) - (levelOf.get(a.id) ?? 0));
  const pick = met.find((entry) => first.get(entry.id) === "right") ?? met[0];
  if (pick) return sentence(pick);
  for (const item of session) {
    if (first.get(item.id) !== "wrong") continue;
    const recap = pairOf(item);
    if (recap.dialect && !recap.dialect.includes(" · ") && sentence(recap)) return sentence(recap);
  }
  return null;
}
