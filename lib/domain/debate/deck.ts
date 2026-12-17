import { ACTIVE_COURSE } from "../../course/registry.ts";
import { courseData, type CourseData } from "../../course/data.ts";
import { contentFor } from "../../variety/content.ts";
import { INTERESTS, type Interest } from "../../listening/interests.ts";
import { EMPTY_DECK, promptsOfDay, type DebateDeck, type DebatePrompt } from "./cards.ts";

/**
 * A course's debate deck, read from its pack's content through the course's
 * data, never named here. A course without one has the empty deck.
 *
 * SERVER-SIDE ONLY: it reads the pack. A page hands its client the cards.
 */
export function debateDeck(data: CourseData = courseData(ACTIVE_COURSE.id)): DebateDeck {
  return contentFor(data.pack).debates ?? EMPTY_DECK;
}

/** Today's prompt card per topic (`promptsOfDay`), counted in UTC days. */
export function promptsToday(deck: DebateDeck, now: number = Date.now()): Partial<Record<Interest, DebatePrompt>> {
  return promptsOfDay(deck, INTERESTS, Math.floor(now / 86_400_000));
}
