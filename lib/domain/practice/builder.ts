import type { Mode } from "./mode.ts";
import type { Order } from "./order.ts";
import { ALL, subjectsScope, type Scope } from "./scope.ts";
import { sessionPath, type Goal } from "./sitting.ts";
import type { Stats } from "./stats.ts";

/**
 * «WAS WILLST DU ÜBEN?» — the choice of what a sitting is about, as three
 * steps: WHAT (everything, words, forms and grammar, a situation, an area,
 * my weak spots), WHICH (one concrete topic, scene, word group or area), and
 * HOW (a quick round, «Nail it», a test).
 *
 * THE OWNER, 2026-12-03, from the personal page: "I choose to exercise. There
 * are no ways for me to choose what I want to exercise. Let's say I want to
 * just learn the words … or just exercise some topic, some grammar topic, or
 * just exercise some situation, or just exercise some area."
 *
 * Everything it produces is a URL of the sitting contract (`sitting.ts`):
 * one scope key, an optional `mode`, `goal=nail`, `order=hard`. So a choice
 * made here, a link on a situation page and the knowledge map all open the
 * same sittings.
 *
 * Pure: the page passes in what the packs hold, the browser what the
 * learner's record says.
 */
export type What = "all" | "words" | "grammar" | "scene" | "module" | "weak";

export const WHATS: readonly What[] = ["all", "words", "grammar", "scene", "module", "weak"];

export type How = "round" | "nail" | "test";

export const HOWS: readonly How[] = ["round", "nail", "test"];

/** The kinds of thing the WHICH step lists, by WHAT. */
export const WHICH_KIND: Partial<Record<What, Target["kind"]>> = {
  words: "group",
  grammar: "topic",
  scene: "scene",
  module: "module",
};

/**
 * One thing that can be practised, with what the learner's state is read
 * from: named subjects (`subjectOf`), or, for a scene and an area, the
 * prefix every line subject of a scene has (`line:<scene>:`) and how many
 * such lines there are, which keeps the page light.
 */
export type Target = {
  kind: "topic" | "scene" | "group" | "module";
  id: string;
  title: string;
  /** One quieter fact: the area a scene belongs to. */
  meta?: string;
  subjects?: readonly string[];
  /** Scenes whose line subjects count, with how many lines each has. */
  lines?: Readonly<Record<string, number>>;
};

export type TargetState = "none" | "some" | "strong";

/** At least this share of a target's subjects known, and it reads as strong. */
export const STRONG_SHARE = 0.8;

/** Known on the record: right at least twice, and the last answer was not wrong. */
export function knownOnRecord(stat: Stats[string] | undefined): boolean {
  if (!stat || stat.right < 2) return false;
  return stat.wrong === undefined || stat.wrong < stat.at;
}

/** Not started, in progress, or strong, from the learner's own answers. */
export function targetState(target: Target, stats: Stats): TargetState {
  let total = 0;
  let started = 0;
  let known = 0;
  for (const subject of target.subjects ?? []) {
    total += 1;
    const stat = stats[subject];
    if (stat) started += 1;
    if (knownOnRecord(stat)) known += 1;
  }
  if (target.lines) {
    const prefixes = Object.keys(target.lines).map((scene) => `line:${scene}:`);
    total += Object.values(target.lines).reduce((n, lines) => n + lines, 0);
    for (const [subject, stat] of Object.entries(stats)) {
      if (!prefixes.some((prefix) => subject.startsWith(prefix))) continue;
      started += 1;
      if (knownOnRecord(stat)) known += 1;
    }
  }
  if (started === 0) return "none";
  return total > 0 && known / total >= STRONG_SHARE ? "strong" : "some";
}

/** At most this many weak spots in one sitting (`MAX_SCOPE_WORDS`). */
export const WEAK_MAX = 30;

/**
 * The learner's weak spots: subjects answered wrong at some point and not
 * known since, most recently missed first.
 */
export function weakSubjects(stats: Stats, max = WEAK_MAX): string[] {
  return Object.entries(stats)
    .filter(([, stat]) => (stat.wrong !== undefined || stat.miss !== undefined) && !knownOnRecord(stat))
    .sort((a, b) => (b[1].wrong ?? b[1].miss?.at ?? 0) - (a[1].wrong ?? a[1].miss?.at ?? 0))
    .slice(0, max)
    .map(([subject]) => subject);
}

export type Choice = {
  what: What;
  /** The target chosen in the WHICH step; none means "all of this kind". */
  which?: string;
  how: How;
  /** Hardest first (`order=hard`). Ignored by a test. */
  hard?: boolean;
  /** For «my weak spots»: the subjects, read from the record. */
  weak?: readonly string[];
};

/** The scope and mode a choice means. */
export function sittingOf(choice: Choice): { scope: Scope; mode: Mode } {
  switch (choice.what) {
    case "all":
      return { scope: ALL, mode: "mixed" };
    case "words":
      return choice.which ? { scope: { kind: "group", id: choice.which }, mode: "mixed" } : { scope: ALL, mode: "words" };
    case "grammar":
      return choice.which ? { scope: { kind: "topic", id: choice.which }, mode: "mixed" } : { scope: ALL, mode: "grammar" };
    case "scene":
      return { scope: choice.which ? { kind: "scene", id: choice.which } : ALL, mode: "mixed" };
    case "module":
      return { scope: choice.which ? { kind: "module", id: choice.which } : ALL, mode: "mixed" };
    case "weak":
      return { scope: subjectsScope(choice.weak ?? []), mode: "mixed" };
  }
}

/** Whether the choice is complete: a situation or an area has to be named. */
export function ready(choice: Choice): boolean {
  if ((choice.what === "scene" || choice.what === "module") && !choice.which) return false;
  if (choice.what === "weak" && (choice.weak ?? []).length === 0) return false;
  return true;
}

/** The session URL a choice opens, opened from `back`. */
export function choiceHref(locale: string, choice: Choice, back?: string): string {
  const { scope, mode } = sittingOf(choice);
  const goal: Goal = choice.how === "nail" ? "nail" : "round";
  const order: Order = choice.hard && choice.how !== "test" ? "hard" : "shuffled";
  return sessionPath(locale, { scope, mode, flow: choice.how === "test" ? "test" : "practice", goal, order }, back);
}
