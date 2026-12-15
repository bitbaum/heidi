import type { AnswerMode } from "../practice/stats.ts";

/**
 * HOW MUCH HELP AN ANSWER HAD (L08).
 *
 * «Richtig» says nothing about whether the learner could do it alone. A word
 * chosen among four, a sentence put together from tiles that were on the
 * screen, a line answered after a hint, and a reply a model corrected are all
 * right answers, and none of them is the learner producing the language on
 * their own. So every answer is tagged with one of four levels, and only the
 * first one can count towards an INDEPENDENT claim:
 *
 *   independent  written by the learner, nothing on screen that held the
 *                answer, no hint: the cleanest retrieval there is
 *   tapped       chosen among options or built from tiles: recognition, or
 *                production with the words given. Unaided, but supported by
 *                what the screen offered
 *   hinted       a hint was shown before the answer
 *   model        a model's feedback or draft shaped the answer
 *
 * «Unaided» (a challenge's «8 of 10 unaided», the trend over time) is the
 * first two: no hint and no model, whatever the format. «Independent» is the
 * first one alone. A screen that shows a hint, or lets a model help, says so
 * in `Answer.how.help` (`record.ts`); everything else follows from the mode.
 */
export type Assist = "independent" | "tapped" | "hinted" | "model";

export const ASSISTS = ["independent", "tapped", "hinted", "model"] as const satisfies readonly Assist[];

/** The help a screen can report beside the mode. */
export type Help = "hinted" | "model";

export function assistOf(mode: AnswerMode | undefined, help?: Help): Assist {
  // The strongest help wins: a typed answer a model corrected is the model's, not the learner's.
  if (help === "model") return "model";
  if (help === "hinted") return "hinted";
  return mode === "type" ? "independent" : "tapped";
}

/** No hint and no model: the learner's own, in whatever format the question was asked. */
export function unaided(assist: Assist): boolean {
  return assist === "independent" || assist === "tapped";
}

/** Only this can count towards an independent claim. */
export function independent(assist: Assist): boolean {
  return assist === "independent";
}
