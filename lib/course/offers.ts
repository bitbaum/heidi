import type { VarietyPack } from "../variety/pack.ts";
import type { DisplayVariety } from "../variety/display.ts";
import { contentFor, type PackContent } from "../variety/content.ts";
import { ladderIds } from "../domain/warmup/ladder.ts";
import type { RouteKey } from "../i18n/routes.ts";

/**
 * WHAT A COURSE HAS BEHIND A DOOR, so the doors it has nothing behind are not
 * shown (A06).
 *
 * The menu, the home page and the practice page were written for the Zurich
 * course, which has all of these. A course from zero has no grammar topics,
 * no culture records and no warm-up ladder yet, and its learner was sent to a
 * heading over nothing: «Grammar» in the menu opened a title and a button,
 * «Customs» opened Zurich's customs, «How much Swiss French do you already
 * understand?» opened practice. Each answer here is read from the course's
 * own data, so a course that writes its first grammar topic gets the menu
 * entry with it, and nothing names a course.
 *
 * Server-side: it reads the course's content (`contentFor`), which no client
 * bundle may import. A component is handed the answers.
 */
export type CourseOffers = {
  /** Grammar topics (`VarietyPack.grammar`): the grammar pages. */
  grammar: boolean;
  /** Culture records (`PackContent.culture`): the customs pages. */
  culture: boolean;
  /** A warm-up ladder (`PackContent.warmup`): the warm-up and every link to it. */
  warmup: boolean;
  /** A family of dialects with a map (`DisplayVariety.family`): the dialect pages. An English course opened «Dialects» on Swiss German's. */
  dialects: boolean;
};

/** Pure over a course's display and content, so a test needs no pack. */
export function offersOf(display: Pick<DisplayVariety, "grammar" | "family">, content: Pick<PackContent, "culture" | "warmup">): CourseOffers {
  return {
    grammar: display.grammar.length > 0,
    culture: (content.culture?.length ?? 0) > 0,
    warmup: content.warmup !== undefined && ladderIds(content.warmup).length > 0,
    dialects: display.family?.atlas !== undefined,
  };
}

/** What the request's course offers (`pageCourseData()`). */
export function courseOffers(data: { pack: VarietyPack; display: Pick<DisplayVariety, "grammar" | "family"> }): CourseOffers {
  return offersOf(data.display, contentFor(data.pack));
}

/**
 * The pages of the menu (`navGroups`) a course has nothing on: they leave the
 * menu, the footer and the wide bar together.
 */
export function unoffered(offers: CourseOffers): RouteKey[] {
  return [...(offers.grammar ? [] : (["grammar"] as const)), ...(offers.culture ? [] : (["culture"] as const)), ...(offers.dialects ? [] : (["dialect"] as const))];
}
