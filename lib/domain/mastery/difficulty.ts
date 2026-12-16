import { distance } from "../saved/patterns.ts";
import type { PracticeItem } from "../practice/types.ts";

/**
 * HOW HARD ONE QUESTION IS, ANSWERED ONE WAY: Easy, Medium or Hard.
 *
 * G, 2026-12-05: "we need criteria for difficulty. the difficult ones should
 * actually be difficult." So the level is not an opinion attached to a
 * question: it is COMPUTED from what the screen asks of the learner
 * (`featuresOf`) by one pure function (`tierOf`), and documented with the
 * same numbers in `docs/difficulty.md`.
 *
 * Not to be confused with two things that already exist and stay as they are:
 * `practice/difficulty.ts` is the LEARNER's setting (easier / fit / harder),
 * and `vocabulary/distance.ts` is how far a WORD is from its German (1, 2, 3).
 * The second is one of the features here (`dialectOnly`).
 */
export type Tier = "easy" | "medium" | "hard";

export const TIERS = ["easy", "medium", "hard"] as const satisfies readonly Tier[];

export function tierRank(tier: Tier): 0 | 1 | 2 {
  return tier === "easy" ? 0 : tier === "medium" ? 1 : 2;
}

/**
 * How an answer is given.
 *
 * `choose`: one of the options shown. `card`: the learner turns a card and
 * marks themselves. `tap`: the answer is assembled from tiles that are on the
 * screen. `type`: the answer is written with nothing to pick from.
 * (Speaking is marked like typing; no practice question records speech yet.)
 */
export type Way = "choose" | "card" | "tap" | "type";

export type Features = {
  way: Way;
  /** The meaning of the answer stands on the screen beside the Zurich text while answering. */
  support: boolean;
  /** Words in what the learner has to understand or produce. */
  words: number;
  /** The Zurich German is far from German: nothing in German leads there (`distance.ts` level 3). */
  dialectOnly: boolean;
  /** Only the right verb form or article counts: a near miss is wrong. */
  formRequired: boolean;
  /** A wrong option is one or two letters from the right one (de / d / s, gaasch / gaht). */
  closeDistractors: boolean;
  /**
   * Meanings on a matching board that belong to no word (`match-decoys.ts`):
   * 0, 2 or 4. With none, the last pairs are found by elimination.
   */
  decoys?: number;
};

/**
 * THE POINTS, and the one rule that is not points.
 *
 *   way        choose 0 · card 0 · tap 2 · type 4
 *   support    −1 when the meaning is on the screen
 *   length     +1 from 4 words, +2 from 8
 *   dialect    +1 when the Zurich German is far from German
 *   forms      +1 when only the right form counts
 *   distractor +1 when a wrong option is one or two letters away
 *   decoys     +2 when a matching board has meanings left over, +3 from four
 *
 *   Hard    typed, and 5 points or more
 *   Medium  2 points or more
 *   Easy    the rest
 *
 * HARD NEEDS TYPING. Choosing tops out at 0 + 2 + 1 + 1 + 1 = 5 points and is
 * still Medium: a question that can be answered by picking cannot be Hard,
 * however close its options. And typing alone (4) is not Hard either: a
 * common word with its meaning shown is Medium; it takes one more real demand
 * (a sentence, a dialect-only word, a verb form or article that must be
 * right) on top of writing it yourself.
 */
export const POINTS = {
  way: { choose: 0, card: 0, tap: 2, type: 4 },
  support: -1,
  longFrom: 4,
  longerFrom: 8,
  dialectOnly: 1,
  formRequired: 1,
  closeDistractors: 1,
  decoys: 2,
  manyDecoys: 3,
  manyDecoysFrom: 4,
} as const;

export const HARD_FROM = 5;
export const MEDIUM_FROM = 2;

export function pointsOf(f: Features): number {
  return (
    POINTS.way[f.way] +
    (f.support ? POINTS.support : 0) +
    (f.words >= POINTS.longerFrom ? 2 : f.words >= POINTS.longFrom ? 1 : 0) +
    (f.dialectOnly ? POINTS.dialectOnly : 0) +
    (f.formRequired ? POINTS.formRequired : 0) +
    (f.closeDistractors ? POINTS.closeDistractors : 0) +
    ((f.decoys ?? 0) >= POINTS.manyDecoysFrom ? POINTS.manyDecoys : (f.decoys ?? 0) > 0 ? POINTS.decoys : 0)
  );
}

export function tierOf(f: Features): Tier {
  const points = pointsOf(f);
  if (f.way === "type" && points >= HARD_FROM) return "hard";
  return points >= MEDIUM_FROM ? "medium" : "easy";
}

const count = (text: string | undefined): number => (text ?? "").split(/\s+/u).filter((w) => /\p{L}/u.test(w)).length;

const fold = (text: string): string => text.normalize("NFC").trim().toLocaleLowerCase("de");

/** Whether some wrong option is within two letters of the right one. */
export function closeOptions(options: readonly string[] | undefined, answer: number): boolean {
  if (!options) return false;
  const right = options[answer];
  if (right === undefined) return false;
  return options.some((o, i) => i !== answer && distance(fold(o), fold(right)) <= 2);
}

/**
 * The ways one question can be answered on this site, in the order of the
 * switch. A question whose view offers one way has one; the ways come from
 * the views themselves (`habit.ts` `modeMatters`, `translate.tsx`'s
 * tiles/typing toggle, `conjugation.tsx`).
 *
 * THE ARTICLE DRILL IS `choose`: its second step writes the article that was
 * just chosen in the first, so what decides it is the choice.
 */
export function waysOf(item: PracticeItem): readonly Way[] {
  switch (item.kind) {
    case "translate":
      return ["tap", "type"];
    case "build":
    case "gaptext":
      return ["tap"];
    case "form":
      return item.drill ? ["choose", "tap", "type"] : ["choose"];
    case "cloze":
    case "card":
    case "recall":
      return ["card"];
    default:
      return ["choose"];
  }
}

/** What the screen asks of the learner, for one question answered one way. */
export function featuresOf(item: PracticeItem, way: Way): Features {
  const dialectOnly = item.source.level === 3;
  const base = { way, dialectOnly, formRequired: false, closeDistractors: false, support: false };
  switch (item.kind) {
    case "translate":
      // The prompt is the meaning; it is the task, not a hint. A typed sentence must get every form
      // right (verb endings, articles); one typed word is spelling, not a form.
      return { ...base, words: count(item.answer), formRequired: way === "type" && count(item.answer) >= 2 };
    case "build":
      return { ...base, words: count(item.answer) };
    case "gaptext":
      return { ...base, support: true, words: (item.lines ?? []).reduce((n, l) => n + count(l.prompt), 0) };
    case "form":
      // The verb's own meaning is shown («gehen»), not the form asked for: no support.
      return {
        ...base,
        words: 1,
        formRequired: true,
        closeDistractors: way === "choose" && closeOptions(item.options, item.answer),
      };
    case "article":
      return { ...base, support: true, words: 2, formRequired: true, closeDistractors: closeOptions(item.options, item.answer) };
    case "auxiliary":
      return { ...base, support: true, words: 2, formRequired: true };
    case "cloze":
      return { ...base, support: true, words: count(item.prompt) };
    case "card":
    case "recall":
      return { ...base, words: count(item.answer) };
    case "pick":
      return { ...base, support: true, words: count(item.prompt), closeDistractors: closeOptions(item.options, item.answer) };
    case "match":
      // As shown: a board with meanings left over (`withDecoys`) cannot be finished by elimination.
      return { ...base, words: 1, decoys: Math.max(0, item.bridges.length - item.targets.length) };
    case "pair":
      return { ...base, words: count(item.options?.[item.answer]), closeDistractors: closeOptions(item.options, item.answer) };
    case "spot":
      return { ...base, support: true, words: item.words?.length ?? 0 };
    case "verify":
      return { ...base, words: count(item.said) };
    case "meaning":
    case "reply":
    case "gist":
    case "transform":
    case "clock":
    case "register":
    case "convention":
      return {
        ...base,
        support: item.optionsIn === "bridge" ? false : Boolean(item.german),
        words: count(item.said ?? item.options?.[item.answer]),
        closeDistractors: item.optionsIn === "target" && closeOptions(item.options, item.answer),
      };
  }
}

/**
 * WHY A QUESTION HAS ITS LEVEL, as a list the badge can say out loud.
 *
 * G, 2026-12-06: "it shouldn't be just the unclickable thing that says it … I
 * should see why it has that difficulty attached." Each reason is one of the
 * inputs `pointsOf` counts, in the order a learner would name them: what
 * Heidi knows about them and this question first (why it is asked THIS way,
 * `ladder.ts`), then how it is answered, then what makes it harder, then
 * what makes it easier. Nothing here is a second opinion: a reason is listed
 * exactly when its feature is set.
 */
export type Reason =
  /** Never answered before: the ladder starts at recognising. */
  | "newToYou"
  /** The last answer was a miss: the ladder stepped one rung down. */
  | "missedLast"
  | "choose"
  | "card"
  | "tap"
  | "type"
  | "long"
  | "veryLong"
  | "dialectOnly"
  | "formRequired"
  | "closeDistractors"
  | "decoys"
  | "manyDecoys"
  | "support";

/** What the learner's record says about this question's subject (`stats.ts`), when the way came from it. */
export type RecordFacts = { seen: boolean; missedLast: boolean };

export function reasonsOf(f: Features, record?: RecordFacts): Reason[] {
  const out: Reason[] = [];
  if (record && !record.seen) out.push("newToYou");
  if (record?.missedLast) out.push("missedLast");
  out.push(f.way);
  if (f.words >= POINTS.longerFrom) out.push("veryLong");
  else if (f.words >= POINTS.longFrom) out.push("long");
  if (f.dialectOnly) out.push("dialectOnly");
  if (f.formRequired) out.push("formRequired");
  if (f.closeDistractors) out.push("closeDistractors");
  if ((f.decoys ?? 0) >= POINTS.manyDecoysFrom) out.push("manyDecoys");
  else if ((f.decoys ?? 0) > 0) out.push("decoys");
  if (f.support) out.push("support");
  return out;
}

/** The record's two facts for a subject's stat: the same reading `rungOf` makes (`ladder.ts`). */
export function recordFacts(stat: { seen: number; at: number; wrong?: number } | undefined): RecordFacts {
  return { seen: (stat?.seen ?? 0) > 0, missedLast: stat?.wrong !== undefined && stat.wrong === stat.at };
}

export function difficultyOf(item: PracticeItem, way: Way): Tier {
  return tierOf(featuresOf(item, way));
}

/**
 * WHO DECIDES WHETHER A TYPED ANSWER COUNTS: the course, on Hard.
 *
 * Below Hard a typed sentence is set beside the course's and the learner
 * marks it (§6: no settled spelling, so a machine would call a respelling
 * wrong). On Hard that let a near miss pass on the learner's word; there the
 * course judges (`typedVerdict`): the exact line, or one of its listed
 * spelling variants, passes; a near miss is a miss and comes back in the
 * sitting like any other.
 */
export function courseJudges(item: PracticeItem, way: Way): boolean {
  return way === "type" && difficultyOf(item, way) === "hard";
}

/** Every way the question can be answered, with its level. */
export function tiersOf(item: PracticeItem): { way: Way; tier: Tier }[] {
  return waysOf(item).map((way) => ({ way, tier: difficultyOf(item, way) }));
}

/** The hardest level this question can be asked at. */
export function topTierOf(item: PracticeItem): Tier {
  return tiersOf(item).reduce<Tier>((top, { tier }) => (tierRank(tier) > tierRank(top) ? tier : top), "easy");
}

/** The question with its levels attached: what every generated item is tagged with (`tagged`). */
export type Tagged<T extends PracticeItem = PracticeItem> = T & { tiers: { way: Way; tier: Tier }[] };

export function tagged<T extends PracticeItem>(item: T): Tagged<T> {
  return { ...item, tiers: tiersOf(item) };
}

/** The way an answer was recorded in (`stats.ts` `AnswerMode`), read as a `Way` for this question. */
export function wayOfAnswer(item: PracticeItem, mode: "choose" | "tap" | "type" | undefined): Way {
  const ways = waysOf(item);
  if (mode && (ways as readonly string[]).includes(mode)) return mode;
  return ways[0]!;
}
