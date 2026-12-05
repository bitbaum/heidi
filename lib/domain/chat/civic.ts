import { CIVIC_FACTS, MAX_CIVIC_ENTRIES } from "../../config/civic-facts.ts";

/**
 * The checked civic facts a message touches, as a paragraph for the model; ""
 * when it touches none. Deterministic and cheap: a keyword table, no model.
 * Only the LATEST message decides, so an old question does not keep adding lines.
 */
export function civicNote(latest: string): string {
  const hits = CIVIC_FACTS.filter((fact) => fact.cues.test(latest)).slice(0, MAX_CIVIC_ENTRIES);
  if (hits.length === 0) return "";
  return [
    "CHECKED FACTS about what the message mentions. For you: answer from them, add nothing the message needs that is not here unless you are certain, and never contradict them. Do not name them as a source.",
    ...hits.flatMap((fact) => fact.lines.map((line) => `- ${line}`)),
  ].join("\n");
}
