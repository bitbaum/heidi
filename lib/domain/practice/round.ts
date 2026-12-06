import { recapOf } from "./answer.ts";
import { holds } from "./mastered.ts";
import type { LearnerModel } from "./model.ts";
import { strengthOf } from "./situation-strength.ts";
import type { Scope } from "./scope.ts";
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
export type Catalog = {
  words: readonly string[];
  scenes: readonly string[];
  /** Each situation's lines that have a question, by scene: what "this topic" is counted against. */
  lines?: Readonly<Record<string, readonly number[]>>;
  /** Each vocabulary group's words. */
  groups?: Readonly<Record<string, readonly string[]>>;
};

/** Read once on the server from the published items. */
export function catalogOf(items: readonly PracticeItem[]): Catalog {
  const words = new Set<string>();
  const scenes = new Set<string>();
  const lines = new Map<string, Set<number>>();
  const groups = new Map<string, Set<string>>();
  for (const item of items) {
    const source = item.source;
    if (source.kind === "word") {
      words.add(source.word);
      if (source.group) groups.set(source.group, (groups.get(source.group) ?? new Set<string>()).add(source.word));
    }
    if (source.kind === "situation") {
      scenes.add(source.scene);
      if (source.line !== undefined) lines.set(source.scene, (lines.get(source.scene) ?? new Set<number>()).add(source.line));
    }
  }
  return {
    words: [...words],
    scenes: [...scenes],
    lines: Object.fromEntries([...lines].map(([scene, set]) => [scene, [...set].sort((a, b) => a - b)])),
    groups: Object.fromEntries([...groups].map(([group, set]) => [group, [...set]])),
  };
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
 * HOW MUCH OF THIS TOPIC IS LEFT (G, 2026-12-06: "still doesn't show how much
 * of this topic I have left to do"). The course-wide counts say "21 of 299
 * words"; this says it for the topics the sitting was about: a situation,
 * counted in its lines, or a vocabulary group, counted in its words.
 *
 * "MASTERED" IS WHAT THE APP ALREADY CALLS HOLDING, not a new bar:
 *   a line   holds as on the situation pages (`situation-strength.ts`):
 *            asked at least `LINE_HOLDS_AT` (2) times, at most a third missed;
 *   a word   holds as on «What you can do» (`mastered.ts` `holds`): asked at
 *            least `MASTERY_ASKED` (4) times, at most a fifth missed.
 * Both are read from the learner model the answers are already written to.
 *
 * WHICH TOPICS: the ones this sitting asked most (`TOPICS_SHOWN`), then any
 * the caller names (the situation the ending hands over to), each once. A
 * topic with nothing to count is left out.
 *
 * THE TOPIC JUST PRACTISED COMES FIRST (QA, 2026-12-06). A sitting opened on
 * one situation asks that situation's lines AND the words they use, and the
 * words share a few big groups: counted by questions alone, «Everyday words»
 * stood above the situation the learner had just sat down to practise, or
 * pushed it off the list. So the sitting's own topic (`leadTopics`: its
 * situation, its vocabulary group, or the situations it was opened on) leads,
 * whatever the counts say, and the rest follow in the order above.
 */
export type TopicProgress = { kind: "scene" | "group"; id: string; mastered: number; total: number; left: number };

/** The most topics an ending names from the sitting itself. */
export const TOPICS_SHOWN = 2;

function topicOf(item: PracticeItem): string | null {
  const source = item.source;
  if (source.kind === "situation" && source.line !== undefined) return `scene:${source.scene}`;
  if (source.kind === "word" && source.group) return `group:${source.group}`;
  return null;
}

/**
 * The topics a sitting was opened on, as `topicProgress` keys them: one
 * situation, one vocabulary group, or the learner's chosen situations. Every
 * other scope (everything, a grammar topic, named words) has no topic this
 * list can count, and the sitting's most asked ones stand in.
 */
export function leadTopics(scope: Scope): string[] {
  const id = "id" in scope ? scope.id : "";
  if (scope.kind === "scene" && id) return [`scene:${id}`];
  if (scope.kind === "group" && id) return [`group:${id}`];
  if (scope.kind === "scenes") return id.split(",").map((scene) => scene.trim()).filter(Boolean).map((scene) => `scene:${scene}`);
  return [];
}

export function topicProgress(
  model: LearnerModel,
  catalog: Catalog,
  session: readonly PracticeItem[],
  also: readonly string[] = [],
  /** The sitting's own topics (`leadTopics`): named first. */
  lead: readonly string[] = [],
): TopicProgress[] {
  const asked = new Map<string, number>();
  for (const item of session) {
    const key = topicOf(item);
    if (key) asked.set(key, (asked.get(key) ?? 0) + 1);
  }
  // Most asked first; the first met wins a tie (a Map keeps the order of first insertion).
  const byAsked = (keys: readonly string[]) =>
    keys.map((key, at) => ({ key, at })).sort((a, b) => (asked.get(b.key) ?? 0) - (asked.get(a.key) ?? 0) || a.at - b.at).map(({ key }) => key);
  // The sitting's own topic leads; with several (the chosen situations), the ones it asked most.
  const led = byAsked([...new Set(lead)]);
  const own = [...new Set([...led, ...byAsked([...asked.keys()])])].slice(0, TOPICS_SHOWN);
  const keys = [...new Set([...own, ...also.map((scene) => `scene:${scene}`)])];
  const out: TopicProgress[] = [];
  for (const key of keys) {
    const kind = key.startsWith("scene:") ? "scene" : "group";
    const id = key.slice(kind.length + 1);
    if (kind === "scene") {
      const lines = catalog.lines?.[id] ?? [];
      if (lines.length === 0) continue;
      const mastered = strengthOf(id, model, new Set(lines)).held;
      out.push({ kind, id, mastered, total: lines.length, left: lines.length - mastered });
    } else {
      const words = catalog.groups?.[id] ?? [];
      if (words.length === 0) continue;
      const mastered = words.filter((word) => {
        const trace = model.words[word];
        return trace !== undefined && holds(trace);
      }).length;
      out.push({ kind, id, mastered, total: words.length, left: words.length - mastered });
    }
  }
  return out;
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
