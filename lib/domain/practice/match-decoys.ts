import { resembles } from "../../text/look-alike.ts";
import type { Difficulty } from "./difficulty.ts";
import type { MatchItem } from "./types.ts";

/**
 * MORE MEANINGS THAN WORDS: what makes a matching board hard.
 *
 * G, 2026-12-06: "if there are more words in the other column. Which would
 * make it harder … and those words should not be just random words, they
 * should be picked based on the difficulty, like it should be actually legit
 * difficult." Four words against four meanings is solved by elimination: the
 * last pair is free, and the third nearly so. With meanings left over that
 * fit nothing, every pair has to be known.
 *
 *   Easy    +0   four meanings, as before
 *   Medium  +2
 *   Hard    +4   twice as many meanings as words
 *
 * WHICH LEVEL a board is shown at is the learner's own setting for the
 * sitting (`difficulty.ts`: easier, just right, harder), the lever that
 * already decides how hard a sitting is.
 *
 * WHICH MEANINGS is decided when the board is generated, from the pack, and
 * ranked hardest first (`rankDecoys`): a meaning from the same field as one
 * of the words («Zwiebel» beside «Rüebli»), the meaning of a word that
 * SOUNDS like one of them, a meaning that looks like a right one, and the
 * wrong FORM of a right meaning («gegangen» beside «gehen»). Never a meaning
 * that could be right for one of the words, never one twice. The same pack
 * always gives the same decoys: there is no dice here; only the ORDER on
 * screen moves between sittings (`present.ts`).
 */
export type MatchLevel = "easy" | "medium" | "hard";

export const MATCH_DECOYS: Readonly<Record<MatchLevel, number>> = { easy: 0, medium: 2, hard: 4 };

/** The most decoys a board is generated with: what Hard shows. */
export const MATCH_DECOYS_MAX = MATCH_DECOYS.hard;

/** The board's level for the learner's setting. */
export function matchLevelOf(difficulty: Difficulty): MatchLevel {
  return difficulty === "easier" ? "easy" : difficulty === "harder" ? "hard" : "medium";
}

/**
 * The board with its level's decoys added to the meanings. `answer` still
 * points at the first four, so nothing else changes; a board generated with
 * fewer decoys than the level asks for shows the ones it has.
 */
export function withDecoys<T extends MatchItem>(item: T, level: MatchLevel): T {
  const extra = (item.decoys ?? []).slice(0, MATCH_DECOYS[level]);
  return extra.length === 0 ? item : { ...item, bridges: [...item.bridges, ...extra] };
}

/** How many meanings on the board belong to no word. */
export function decoyCount(item: Pick<MatchItem, "targets" | "bridges">): number {
  return Math.max(0, item.bridges.length - item.targets.length);
}

/** One word of a board, as the ranking sees it. */
export type BoardWord = { target: string; bridge: string; field?: string | undefined; group: string };

/** A meaning that could be added, and where it comes from. */
export type Candidate = {
  /** What would stand in the meanings column. */
  gloss: string;
  /** The course word it is the meaning of; absent for a field's own decoy or a form. */
  target?: string | undefined;
  field?: string | undefined;
  group?: string | undefined;
  /** The wrong form of one of the board's own meanings. */
  form?: boolean | undefined;
};

/** Above this, two words are sound-alikes for a reader skimming them (`resembles`). */
export const SOUND_ALIKE = 0.5;

export type Ranked = { gloss: string; score: number; why: ("field" | "sound" | "look" | "form" | "group")[] };

/**
 * The candidates, hardest first, with why each is hard. Pure and stable:
 * ties fall to the gloss itself, in code-point order.
 *
 *   field  +3   the same field of meaning as one of the board's words
 *   sound  +3×  how much its word sounds like one of the board's (from `SOUND_ALIKE`)
 *   look   +2×  how much the meaning looks like a right meaning
 *   form   +2   the wrong form of a right meaning
 *   group  +1   the same kind of word (the course's own grouping)
 *
 * A candidate with none of these is not a decoy: a meaning that has nothing
 * to do with the board is answered by its shape.
 */
export function rankDecoys(board: readonly BoardWord[], candidates: readonly Candidate[]): Ranked[] {
  const fields = new Set(board.map((w) => w.field).filter((f): f is string => Boolean(f)));
  const groups = new Set(board.map((w) => w.group));
  const ranked: Ranked[] = [];
  for (const c of candidates) {
    const why: Ranked["why"] = [];
    let score = 0;
    if (c.field && fields.has(c.field)) {
      score += 3;
      why.push("field");
    }
    const sound = c.target ? Math.max(0, ...board.map((w) => resembles(c.target!, w.target))) : 0;
    if (sound >= SOUND_ALIKE) {
      score += 3 * sound;
      why.push("sound");
    }
    const look = Math.max(0, ...board.map((w) => resembles(c.gloss, w.bridge)));
    if (look >= SOUND_ALIKE) {
      score += 2 * look;
      why.push("look");
    }
    if (c.form) {
      score += 2;
      why.push("form");
    }
    if (c.group && groups.has(c.group)) {
      score += 1;
      why.push("group");
    }
    if (why.length === 0 || (why.length === 1 && why[0] === "group" && fields.size > 0)) continue;
    ranked.push({ gloss: c.gloss, score, why });
  }
  return ranked.sort((a, b) => b.score - a.score || (a.gloss < b.gloss ? -1 : a.gloss > b.gloss ? 1 : 0));
}

/**
 * The first `n` ranked meanings that are safe to show: none that is, or
 * could pass for, a meaning already on the board or already picked
 * (`same`), and at most one wrong form, kept for the last places (Hard).
 */
export function pickDecoys(ranked: readonly Ranked[], taken: readonly string[], same: (a: string, b: string) => boolean, n: number = MATCH_DECOYS_MAX): string[] {
  const out: string[] = [];
  const clear = (gloss: string) => ![...taken, ...out].some((t) => same(t, gloss));
  const forms = ranked.filter((r) => r.why.includes("form"));
  const others = ranked.filter((r) => !r.why.includes("form"));
  for (const r of others) {
    if (out.length >= n - (forms.length > 0 && n > MATCH_DECOYS.medium ? 1 : 0)) break;
    if (clear(r.gloss)) out.push(r.gloss);
  }
  for (const r of [...forms, ...others]) {
    if (out.length >= n) break;
    if (!out.includes(r.gloss) && clear(r.gloss)) out.push(r.gloss);
  }
  return out;
}
