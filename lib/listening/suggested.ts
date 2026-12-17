import type { VarietyPack } from "../variety/pack.ts";
import { suggestable } from "./flow.ts";
import type { Suggestable } from "./interests.ts";
import { LISTENING_SOURCES, type ListeningSource } from "./sources.ts";
import { earOf, sourcesFor } from "./course.ts";

/**
 * What can be suggested for an interest in a course, ranked, each
 * with its row: only rows the course lists (`course.ts`). Server only: it
 * reads the pack (which says whether a recogniser returns the spoken variety)
 * so that no page has to.
 */
export function suggested(pack: VarietyPack): { candidate: Suggestable; source: ListeningSource }[] {
  const byId = new Map(LISTENING_SOURCES.map((source) => [source.id, source]));
  return suggestable(pack, sourcesFor(earOf(pack))).map((candidate) => ({ candidate, source: byId.get(candidate.id)! }));
}
