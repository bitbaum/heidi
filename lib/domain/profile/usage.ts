import type { Skill } from "../../variety/pack.ts";
import type { WeekMark } from "../progress/streak.ts";

/**
 * «Nutze ich Heidi gut?» — ONE observation, with ONE thing to do about it.
 *
 * WHAT THIS IS NOT. Not a grade, not a score, not a list of everything that
 * could be better (HEIDI.md §8, and §3: counted as gain, never as loss). A
 * learner who opens their page should read one true sentence about how they
 * have been using Heidi and see one button; five tips are five things to feel
 * behind on.
 *
 * HOW ONE IS CHOSEN. The rules below are tried in order and the first that
 * applies is the answer. The order is "what helps most first": things that
 * are slipping away (a pause with reviews waiting) before things that are
 * merely missing (a kind of practice never tried), and a goal that does not
 * fit a life before either of the "try this too" suggestions, because a goal
 * missed three weeks running makes everything else on the page read as
 * failure.
 *
 * EVERY NUMBER IS OURS, not a finding, and each is one constant: how long a
 * pause is, how many reviews are a pile, how many answers before a habit can
 * be called one-sided. They are stated so each is one decision.
 *
 * THE FIRST SKILL IS READ FROM THE PACK (`learner.priority`), never assumed:
 * Zurich German opens on listening; a course whose learners already
 * understand opens on something else, and for them "you have not listened
 * yet" would be advice for somebody else.
 *
 * Pure: facts in, one observation out. The page gathers the facts on the
 * device, because two of them (speaking takes, listening lessons) live
 * nowhere else.
 */

/** Days without practice that count as a pause. */
export const PAUSE_DAYS = 5;
/** Reviews waiting that count as a pile, without a pause. */
export const PILE = 25;
/** Answers before "only one kind of practice" can be said of somebody. */
export const HABIT_ANSWERS = 16;
/** Answers before a kind never tried is worth pointing out. */
export const SETTLED_ANSWERS = 8;
/** Answers before speaking is suggested: something to say has to be there first. */
export const SPEAK_AFTER_ANSWERS = 40;
/** Weeks in a row a goal has to be missed, or passed, before changing it is offered. */
export const GOAL_WEEKS = 3;

export type Usage = {
  /** Whole days since the last practice; null if there has been none. */
  daysSinceLast: number | null;
  /** Questions and saved words due now. */
  due: number;
  /** The last weeks and this one, oldest first (`rhythm`). */
  weeks: readonly WeekMark[];
  weekGoal: number;
  /** Answers given so far, by what they were about. */
  answers: { situations: number; words: number; grammar: number };
  /** Listening lessons started or finished, on this device. */
  listened: number;
  /** Speaking takes kept, on this device. */
  spoken: number;
  /** The skill the pack says comes first for this course's learners. */
  firstSkill: Skill;
  /** A situation not yet started, to go to when nothing needs attention. */
  nextScene: string | null;
};

export type Action =
  | { kind: "review" }
  | { kind: "round" }
  | { kind: "scene"; id: string }
  | { kind: "situations" }
  | { kind: "listen" }
  | { kind: "speak" }
  | { kind: "goal"; to: number };

export type Observation =
  | { id: "new" }
  | { id: "pause"; days: number; due: number; action: Action }
  | { id: "piling"; due: number; action: Action }
  | { id: "goalHigh"; goal: number; action: Extract<Action, { kind: "goal" }> }
  | { id: "listenFirst"; action: Action }
  | { id: "wordsOnly"; action: Action }
  | { id: "situationsOnly"; action: Action }
  | { id: "speakNever"; action: Action }
  | { id: "goalLow"; goal: number; action: Extract<Action, { kind: "goal" }> }
  | { id: "fine"; action: Action };

/** The observations in the order they are tried. A test holds the code to this list. */
export const PRIORITY = [
  "new",
  "pause",
  "piling",
  "goalHigh",
  "listenFirst",
  "wordsOnly",
  "situationsOnly",
  "speakNever",
  "goalLow",
  "fine",
] as const satisfies readonly Observation["id"][];

const total = (u: Usage) => u.answers.situations + u.answers.words + u.answers.grammar;

/** The finished weeks, newest first: this week is still open and proves nothing either way. */
const finished = (u: Usage) => u.weeks.filter((w) => !w.current).reverse();

/**
 * A goal the last weeks did not reach, and the goal they did.
 *
 * Three finished weeks in a row under the goal each had — and at least one of
 * them with practice in it, or this is a pause and not a goal that is too
 * high. The offer is the best of those weeks: a number they have already
 * managed, never one picked for them.
 */
function goalTooHigh(u: Usage): number | null {
  const weeks = finished(u).slice(0, GOAL_WEEKS);
  if (u.weekGoal <= 1 || weeks.length < GOAL_WEEKS) return null;
  if (!weeks.every((w) => w.days < w.goal) || weeks.every((w) => w.days === 0)) return null;
  const managed = Math.max(...weeks.map((w) => w.days));
  return managed < u.weekGoal ? Math.max(1, managed) : null;
}

/** A goal passed three weeks running, and the least of those weeks: again a number already managed. */
function goalTooLow(u: Usage): number | null {
  const weeks = finished(u).slice(0, GOAL_WEEKS);
  if (u.weekGoal >= 7 || weeks.length < GOAL_WEEKS) return null;
  if (!weeks.every((w) => w.days > w.goal)) return null;
  const managed = Math.min(7, ...weeks.map((w) => w.days));
  return managed > u.weekGoal ? managed : null;
}

const RULES: readonly ((u: Usage) => Observation | null)[] = [
  // Nothing yet: nothing to observe, and the page says so rather than inventing advice.
  (u) => (u.daysSinceLast === null && total(u) === 0 ? { id: "new" } : null),
  // A pause with reviews waiting: the one case where what was learned is slipping.
  (u) =>
    u.daysSinceLast !== null && u.daysSinceLast >= PAUSE_DAYS && u.due > 0
      ? { id: "pause", days: u.daysSinceLast, due: u.due, action: { kind: "review" } }
      : null,
  (u) => (u.due >= PILE ? { id: "piling", due: u.due, action: { kind: "review" } } : null),
  (u) => {
    const to = goalTooHigh(u);
    return to === null ? null : { id: "goalHigh", goal: u.weekGoal, action: { kind: "goal", to } };
  },
  (u) =>
    u.firstSkill === "listening" && u.listened === 0 && total(u) >= SETTLED_ANSWERS
      ? { id: "listenFirst", action: { kind: "listen" } }
      : null,
  (u) =>
    total(u) >= HABIT_ANSWERS && u.answers.situations === 0 && u.answers.words > 0
      ? { id: "wordsOnly", action: u.nextScene ? { kind: "scene", id: u.nextScene } : { kind: "situations" } }
      : null,
  (u) =>
    total(u) >= HABIT_ANSWERS && u.answers.words === 0 && u.answers.grammar === 0 && u.listened === 0
      ? { id: "situationsOnly", action: { kind: "listen" } }
      : null,
  (u) => (u.spoken === 0 && total(u) >= SPEAK_AFTER_ANSWERS ? { id: "speakNever", action: { kind: "speak" } } : null),
  (u) => {
    const to = goalTooLow(u);
    return to === null ? null : { id: "goalLow", goal: u.weekGoal, action: { kind: "goal", to } };
  },
];

/** The one observation for this learner: the first rule that applies, else "this is going well". */
export function observe(u: Usage): Observation {
  for (const rule of RULES) {
    const found = rule(u);
    if (found) return found;
  }
  return { id: "fine", action: u.nextScene ? { kind: "scene", id: u.nextScene } : { kind: "round" } };
}
