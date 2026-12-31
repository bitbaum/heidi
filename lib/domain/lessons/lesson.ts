import { belowStart } from "../practice/difficulty.ts";
import type { Level } from "../vocabulary/distance.ts";
import { subjectOf } from "../practice/subject.ts";
import { permutation, type Random } from "../practice/random.ts";
import type { PracticeItem } from "../practice/types.ts";

/**
 * ONE LESSON OF A GUIDED PATH, as four steps (owner, 2026-12-16: «a lesson
 * they read, then practise, then are tested on; and the next lesson»):
 *
 *   1. WARM-UP. A few questions BEFORE anything is explained, and a couple
 *      from the lesson before. Trying first and being told after helps the
 *      explanation stick even when the first try is wrong (pretesting, Pan &
 *      Carpenter 2023); the review questions keep the last lesson from
 *      fading (spacing).
 *   2. READ. What the situation is and the few words that carry it: built
 *      from the course's own data (`reading.ts`), so no lesson text is
 *      written by hand and none is made up.
 *   3. PRACTISE. The situation's guided run, as it exists.
 *   4. TEST. Fresh questions, never the warm-up's. About four in five right
 *      passes (the aim the method page states), and a pass is what moves the
 *      path on (`passedOf`).
 *
 * WHY IT IS HERE AND PURE. Nothing in this file knows a course, a path, a
 * scene or a language: a lesson is a pool of questions and a few numbers.
 * Any path of any course (care, fide, Swiss Standard German writing) reuses
 * it by handing in another pool, and changing the shape of every lesson is
 * changing `LESSON` (YC-style iteration: one constant, not a migration).
 */
export const LESSON = {
  /** Questions before the reading. */
  warmup: 3,
  /** Questions from the lesson before, at the start of the next. */
  review: 2,
  /**
   * Questions in the end test, at most. Six, not more: a scene's fair
   * questions are 6 to 28 (2026-12-16), and the warm-up must not be left
   * with none. Five of six passes, four does not.
   */
  test: 6,
  /** Fewer than this and a lesson has no test: it is passed by practising. */
  minTest: 5,
  /** The share right that passes. */
  passAt: 0.8,
  /**
   * Test questions of one kind, at most, while the pool has other kinds.
   * A care lesson's test drew three clock times out of six (walked
   * 2026-12-16): a test of one trick, not of the lesson.
   */
  sameKind: 2,
} as const;

/** `rest`: the pool's other questions, for a lesson that practises in place (no situation run). */
export type LessonDraw = { warmup: PracticeItem[]; test: PracticeItem[]; rest: PracticeItem[] };

/**
 * The questions of one sitting of a lesson: a warm-up and a test that share
 * no subject (no word or line asked in both), from the lesson's pool, mixed
 * by `random`, and up to `LESSON.review` questions from `before` (the last
 * lesson's pool) at the start of the warm-up. Each sitting draws anew, so a
 * retake is not the same test. Questions under the level the learner starts
 * at (`startLevelOf`) are drawn last: a lesson is one situation, so they stay
 * where the situation has nothing else.
 */
export function drawLesson(pool: readonly PracticeItem[], random: Random, before: readonly PracticeItem[] = [], start: Level = 1): LessonDraw {
  const drawn = permutation(pool.length, random).map((i) => pool[i]!);
  const mixed = [...drawn.filter((item) => !belowStart(item, start)), ...drawn.filter((item) => belowStart(item, start))];
  const seen = new Set<string>();
  const take = (from: readonly PracticeItem[], n: number, fits: (item: PracticeItem, out: readonly PracticeItem[]) => boolean = () => true) => {
    const out: PracticeItem[] = [];
    for (const item of from) {
      if (out.length >= n) break;
      const subject = subjectOf(item);
      if (seen.has(subject) || !fits(item, out)) continue;
      seen.add(subject);
      out.push(item);
    }
    return out;
  };
  // The test first: it is the one that must be big enough to mean something.
  // Varied where the pool allows, then topped up from whatever is left.
  const varied = take(mixed, LESSON.test, (item, out) => out.filter((o) => o.kind === item.kind).length < LESSON.sameKind);
  const test = [...varied, ...take(mixed, LESSON.test - varied.length)];
  const fresh = take(mixed, LESSON.warmup);
  const back = before.length > 0 ? take(permutation(before.length, random).map((i) => before[i]!), LESSON.review) : [];
  const rest = take(mixed, mixed.length);
  return { warmup: [...back, ...fresh], test, rest };
}

/** Whether a test of `of` questions with `right` answered right is a pass. */
export function passes(right: number, of: number): boolean {
  return of >= LESSON.minTest && right / of >= LESSON.passAt - 1e-9;
}

/** When each lesson was passed, by lesson id: what the profile keeps, no score (HEIDI.md §8). */
export type LessonsPassed = Readonly<Record<string, string>>;

export type LessonState = "passed" | "next" | "open" | "later";

/**
 * Where each lesson of a path stands. «next» is the first not yet passed.
 * With `gated` the ones after it are «later»: reachable, never locked — a
 * learner who already knows a lesson can take its test straight away and
 * pass it (testing out). Without it every lesson not passed is «open».
 */
export function lessonStates(ids: readonly string[], passed: LessonsPassed, gated: boolean): Record<string, LessonState> {
  const out: Record<string, LessonState> = {};
  let next: string | undefined;
  for (const id of ids) {
    if (passed[id]) out[id] = "passed";
    else if (!next) {
      next = id;
      out[id] = "next";
    } else out[id] = gated ? "later" : "open";
  }
  return out;
}

/** The record with one lesson passed now. Passing again keeps the first date. */
export function withPassed(passed: LessonsPassed | undefined, id: string, now: Date): Record<string, string> {
  return { ...(passed ?? {}), [id]: passed?.[id] ?? now.toISOString() };
}
