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
 * so «Was du kannst» and the list of situations cannot disagree about a scene.
 *
 * NOT A SCORE (§8). A node has a state and the counts it came from; there is
 * no percentage of the person anywhere here.
 *
 * Pure, and safe for the browser: the course comes in as plain data built on
 * the server (`course.ts`).
 */

export type NodeKind = "scene" | "topic" | "group";

/**
 * Where a learner stands on one node, in five steps.
 *
 * `weak` is not a step between `started` and `solid`: it is what any node is
 * once it was answered wrong lately, whatever it was before.
 */
export type KnowledgeState = "new" | "started" | "weak" | "solid" | "mastered";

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
  /** How hard it is as a whole (`levelOfItems`), where its questions say. */
  level?: 1 | 2 | 3;
};

export type Course = { areas: readonly CourseArea[]; nodes: readonly CourseNode[] };

export const nodeId = (kind: NodeKind, ref: string): string => `${kind}:${ref}`;

/** «Fragewörter — und die Falle darin» prints as «Fragewörter» in a row; the topic's page says the rest. */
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
 * and simply due again has days or weeks of stability and is NOT this: a page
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
