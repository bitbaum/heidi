import type { KnowledgeState } from "../../visual/knowledge-map/types.ts";
import { holds } from "../practice/mastered.ts";
import { stateOf, type Card, type Memory } from "../practice/memory.ts";
import type { LearnerModel, Trace } from "../practice/model.ts";
import { LINE_MISS_RATE, STEADY_SHARE, strengthOf } from "../practice/situation-strength.ts";
import { situationProgress } from "../situations/progress.ts";
import type { SceneOutline } from "../situations/scene.ts";

/**
 * «Was du kannst»: every situation, grammar topic and word group of the
 * course, each with where THIS learner stands on it.
 *
 * Owner, 2026-12-03, from a phone: "they should really know what their
 * progress is, what they know and what they don't know … it should encourage
 * people to fill out their weak spots."
 *
 * ONE LEDGER, read, never written. The learner model's traces (`model.ts`),
 * the review memory's cards (`memory.ts`) and, for a situation, the same two
 * readings the situation pages give (`progress.ts`, `situation-strength.ts`),
 * so the map and the list of situations cannot disagree about a scene.
 *
 * NOT A SCORE (§8). A node has a state and the counts it came from; there is
 * no percentage of the person anywhere here.
 *
 * Pure, and safe for the browser: the course comes in as plain data built on
 * the server (`course.ts`).
 */

export type NodeKind = "scene" | "topic" | "group";

export type CourseArea = { id: string; kind: "situations" | "grammar" | "words" };

export type CourseNode = {
  /** `scene:apero`, `topic:no-preterite`, `group:verbs` (`nodeId`). */
  id: string;
  kind: NodeKind;
  /** The id in the packs: `apero`. */
  ref: string;
  area: string;
  /** How much there is in it: askable lines of a scene, questions of a topic, words of a group. */
  size: number;
  /**
   * The questions of a topic or group, for what is due and when it was last
   * seen. A scene's come from its outline. Absent where a page did not send
   * them: then nothing of the node is due as far as this page knows.
   */
  ids?: readonly string[];
  /** The words of a group. */
  words?: readonly string[];
};

export type Course = { areas: readonly CourseArea[]; nodes: readonly CourseNode[]; links: readonly { from: string; to: string }[] };

export const nodeId = (kind: NodeKind, ref: string): string => `${kind}:${ref}`;

/** «Fragewörter — und die Falle darin» prints as «Fragewörter» on the map; the sheet says the rest. */
export function shortName(title: string): string {
  return title.split(/\s+[—–]\s+/)[0]!.trim() || title;
}

export type Ledger = { model: LearnerModel; memory: Memory };

export type NodeReading = {
  id: string;
  kind: NodeKind;
  ref: string;
  area: string;
  state: KnowledgeState;
  /** Answers about it, and how many were right: the learner model's trace. */
  asked: number;
  right: number;
  /** When a question of it was last answered, epoch ms; null when never. */
  lastSeen: number | null;
  /** Its questions due again now. */
  due: number;
  /** Lines followed of a scene, or words met of a group, out of how many. Absent for a topic. */
  part?: { done: number; of: number };
};

/**
 * A card whose answer did not hold: due again, and with less than a day of
 * stability left — what FSRS leaves after an «again». A card answered right
 * and simply due again has days or weeks of stability and is NOT this: a map
 * that turned red each time the schedule asked for a review would be red for
 * every learner who practises, and would say nothing.
 */
export const SLIPPED_STABILITY_DAYS = 1;

export function slipped(card: Card, at: number): boolean {
  return card.due <= at && stateOf(card).s < SLIPPED_STABILITY_DAYS;
}

/** Asked at least twice and missed more than one time in three: the line rate `situation-strength.ts` uses. */
export function missedOften(trace: Trace | undefined): boolean {
  return Boolean(trace && trace.asked >= 2 && trace.missed / trace.asked > LINE_MISS_RATE);
}

/** How many right answers before a topic or group "sits well" (and fewer than mastery's four). */
export const SOLID_ASKED = 3;

/** And a group must have a third of its words met to sit well, two thirds (`STEADY_SHARE`) for mastery. */
export const SOLID_SHARE = 1 / 3;

const AXIS = { scene: "scenes", topic: "topics", group: "groups" } as const;

function cardsOf(ids: readonly string[], memory: Memory): Card[] {
  const out: Card[] = [];
  for (const id of ids) {
    const card = memory[id];
    if (card) out.push(card);
  }
  return out;
}

/** One node, read from the ledger. `outline` is required for a scene and ignored otherwise. */
export function readNode(node: CourseNode, ledger: Ledger, now: Date, outline?: SceneOutline): NodeReading {
  const at = now.getTime();
  const ids = node.kind === "scene" ? (outline?.askable.flatMap((a) => a.ids) ?? []) : (node.ids ?? []);
  const cards = cardsOf(ids, ledger.memory);
  const trace = ledger.model[AXIS[node.kind]][node.ref] ?? { asked: 0, missed: 0 };
  const due = cards.filter((card) => card.due <= at).length;
  const lastSeen = cards.length > 0 ? Math.max(...cards.map((card) => card.seen)) : null;
  const slips = cards.some((card) => slipped(card, at));
  const base = { id: node.id, kind: node.kind, ref: node.ref, area: node.area, asked: trace.asked, right: trace.asked - trace.missed, lastSeen, due };
  const untouched = trace.asked === 0 && cards.length === 0;

  if (node.kind === "scene") {
    if (!outline) return { ...base, state: untouched ? "new" : "started" };
    const progress = situationProgress(outline, ledger, now);
    const strength = strengthOf(node.ref, ledger.model, new Set(outline.askable.map((a) => a.line)));
    const part = { done: progress.followed, of: progress.total };
    const state: KnowledgeState =
      progress.state === "new" && untouched
        ? "new"
        : progress.revisit.length > 0 || slips
          ? "weak"
          : strength.standing === "sure"
            ? "mastered"
            : strength.standing === "steady" || progress.state === "followed" || progress.state === "due"
              ? "solid"
              : "started";
    return { ...base, state, part };
  }

  const rate = trace.asked > 0 ? trace.missed / trace.asked : 0;
  const words = node.words ?? [];
  const met = words.filter((word) => (ledger.model.words[word]?.asked ?? 0) > 0).length;
  const share = words.length > 0 ? met / words.length : 1;
  const part = node.kind === "group" ? { part: { done: met, of: words.length } } : {};

  let state: KnowledgeState;
  if (untouched && met === 0) state = "new";
  else if (slips || missedOften(trace)) state = "weak";
  else if (holds(trace) && (node.kind === "topic" || share >= STEADY_SHARE)) state = "mastered";
  else if (trace.asked >= SOLID_ASKED && rate <= LINE_MISS_RATE && (node.kind === "topic" || share >= SOLID_SHARE)) state = "solid";
  else state = "started";
  return { ...base, state, ...part };
}

/** Every node of the course, in the course's order. */
export function readCourse(course: Course, outlines: readonly SceneOutline[], ledger: Ledger, now: Date): NodeReading[] {
  const byId = new Map(outlines.map((o) => [o.id, o]));
  return course.nodes.map((node) => readNode(node, ledger, now, node.kind === "scene" ? byId.get(node.ref) : undefined));
}

/** How many nodes are in each state: the legend's counts. */
export function countStates(readings: readonly NodeReading[]): Record<KnowledgeState, number> {
  const out: Record<KnowledgeState, number> = { new: 0, started: 0, weak: 0, solid: 0, mastered: 0 };
  for (const r of readings) out[r.state] += 1;
  return out;
}

/** Every word of the course's groups: what "words that keep slipping" are counted among. */
export function vocabularyOf(course: Course): string[] {
  return course.nodes.flatMap((n) => n.words ?? []);
}

/**
 * The course's words that keep slipping: missed at least twice, and more than
 * one time in three. The ones missed most often first.
 */
export function slippingWords(model: LearnerModel, vocabulary: readonly string[]): string[] {
  const known = new Set(vocabulary);
  return Object.entries(model.words)
    .filter(([word, trace]) => known.has(word) && trace.missed >= 2 && missedOften(trace))
    .sort(([a, x], [b, y]) => y.missed / y.asked - x.missed / x.asked || y.missed - x.missed || a.localeCompare(b))
    .map(([word]) => word);
}

/**
 * One line of «Deine Lücken», each something to do.
 *
 * `known`      situations that hold: practise them so they stay.
 * `notStarted` your own situations not yet begun: start the first.
 * `weak`       situations, or one grammar topic, that wobble: drill until it sits.
 * `areaNew`    situations not begun in the areas you are in: start the first.
 * `slipping`   words missed again and again: drill those words.
 * `start`      nothing done yet: where to begin.
 */
export type Spot =
  | { kind: "known"; refs: string[] }
  | { kind: "notStarted"; refs: string[] }
  | { kind: "weak"; of: "scene" | "topic"; refs: string[] }
  | { kind: "areaNew"; refs: string[] }
  | { kind: "slipping"; words: string[] }
  | { kind: "start"; ref: string };

/** At most this many lines: a card, not a report. The map is one tap away. */
export const SPOTS_MAX = 5;

/**
 * The lines, in the order that serves the learner (owner, 2026-12-03): their
 * own situations first — what holds, what they have not begun, what wobbles —
 * then the situations not begun in the areas they chose, then what wobbles
 * elsewhere, then the words that keep slipping.
 *
 * `yours` is the learner's own situations, in their order (`yoursOf` in
 * `next.ts`: the ones they picked, or the ones that serve their reason).
 * Without any, "your areas" are the areas they have begun something in.
 * `start` is where a learner with nothing done begins (`nextSituation`).
 *
 * Nothing is counted in advance: every list is read from the course as it is
 * now, so a situation added tomorrow is in tomorrow's card.
 */
export function weakSpots({
  readings,
  yours,
  slipping,
  start,
  max = SPOTS_MAX,
}: {
  readings: readonly NodeReading[];
  yours: readonly string[];
  slipping: readonly string[];
  start: string | null;
  max?: number;
}): Spot[] {
  const scenes = readings.filter((r) => r.kind === "scene");
  if (readings.every((r) => r.state === "new") && slipping.length === 0) return start ? [{ kind: "start", ref: start }] : [];

  const byRef = new Map(scenes.map((r) => [r.ref, r]));
  const own = yours.map((ref) => byRef.get(ref)).filter((r): r is NodeReading => r !== undefined);
  const mine = new Set(own.map((r) => r.ref));
  const holdsWell = (r: NodeReading) => r.state === "solid" || r.state === "mastered";
  const areas = new Set((own.length > 0 ? own : scenes.filter((r) => r.state !== "new")).map((r) => r.area));
  const refs = (list: readonly NodeReading[]) => list.map((r) => r.ref);

  const spots: Spot[] = [];
  const add = (spot: Spot, list: readonly unknown[]) => {
    if (list.length > 0) spots.push(spot);
  };

  const pool = own.length > 0 ? own : scenes;
  const known = pool.filter(holdsWell);
  add({ kind: "known", refs: refs(known) }, known);
  if (own.length > 0) {
    const notStarted = own.filter((r) => r.state === "new");
    add({ kind: "notStarted", refs: refs(notStarted) }, notStarted);
  }
  const weakOwn = own.filter((r) => r.state === "weak");
  add({ kind: "weak", of: "scene", refs: refs(weakOwn) }, weakOwn);
  const areaNew = scenes.filter((r) => !mine.has(r.ref) && areas.has(r.area) && r.state === "new");
  const weakElsewhere = scenes.filter((r) => !mine.has(r.ref) && r.state === "weak");
  // With situations of their own, their areas come before what wobbles elsewhere;
  // without, everything is "elsewhere", and what wobbles comes first.
  if (own.length > 0) {
    add({ kind: "areaNew", refs: refs(areaNew) }, areaNew);
    add({ kind: "weak", of: "scene", refs: refs(weakElsewhere) }, weakElsewhere);
  } else {
    add({ kind: "weak", of: "scene", refs: refs(weakElsewhere) }, weakElsewhere);
    add({ kind: "areaNew", refs: refs(areaNew) }, areaNew);
  }
  // One grammar topic at a time: the drill is on one topic, so the line names one.
  const topic = readings.filter((r) => r.kind === "topic" && r.state === "weak").sort((a, b) => b.asked - b.right - (a.asked - a.right))[0];
  if (topic) spots.push({ kind: "weak", of: "topic", refs: [topic.ref] });
  add({ kind: "slipping", words: [...slipping] }, slipping);

  // The words are kept when the card is full: "14 words keep slipping" is the line a learner can act on today.
  if (spots.length <= max) return spots;
  const words = spots.find((s) => s.kind === "slipping");
  const rest = spots.filter((s) => s !== words);
  return words ? [...rest.slice(0, max - 1), words] : rest.slice(0, max);
}
