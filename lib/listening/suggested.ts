import { VARIETY } from "../variety/active.ts";
import { suggestable } from "./flow.ts";
import type { Suggestable } from "./interests.ts";
import { LISTENING_SOURCES, type ListeningSource } from "./sources.ts";

/**
 * What can be suggested for an interest in the active course, ranked, each
 * with its row. Server only: it reads the pack (which says whether a
 * recogniser returns the spoken variety) so that no page has to.
 */
export function suggested(): { candidate: Suggestable; source: ListeningSource }[] {
  const byId = new Map(LISTENING_SOURCES.map((source) => [source.id, source]));
  return suggestable(VARIETY).map((candidate) => ({ candidate, source: byId.get(candidate.id)! }));
}
