import type { VarietyPack } from "../variety/pack.ts";
import type { Spoken } from "./source.ts";
import type { TranscriptSource } from "./transcript.ts";

/**
 * How much may be asked about a piece, given where its text came from.
 *
 * A detail question is keyed to one line of the transcript. When that line
 * was written by a recogniser listening to a variety it does not return
 * faithfully, the key can be wrong — the pack records the word error rate,
 * and the text comes out in the bridge, not in what was said. A learner told
 * "wrong" by such a key is the failure HEIDI.md §8 exists to prevent. The
 * piece as a whole survives that error rate; a single line does not. So:
 *
 *   full — text a person wrote (publisher, pasted), or machine text of speech
 *          the recogniser returns as spoken;
 *   gist — machine text of speech the recogniser does NOT return as spoken:
 *          one question about the whole, no detail questions;
 *   none — no text at all.
 *
 * Automatic captions on a source the register does not describe (or calls
 * mixed) are treated like the dialect case: nobody knows which lines were
 * recognised faithfully, and one question is better than a wrong key.
 *
 * Nothing here names a variety: the pack says whether its recognition returns
 * the spoken variety, and the register says what a source speaks.
 */
export type QuestionScope = "full" | "gist" | "none";

export function questionScope(source: TranscriptSource | null | undefined, spoken: Spoken | null, pack: VarietyPack): QuestionScope {
  if (!source) return "none";
  if (source === "publisher" || source === "pasted") return "full";
  const { recognition } = pack.capabilities;
  if (recognition.available && recognition.returnsSpokenVariety) return "full";
  if (source === "rendering") return "gist";
  return spoken === "standard" ? "full" : "gist";
}

/**
 * How much could be asked about a register row BEFORE anybody has followed
 * it, read from what the register says about it.
 *
 * The same rule as above, applied to the text a lesson on that row would
 * get: the publisher's own captions where the row has them, a machine's text
 * otherwise. So a suggestion can say honestly, in advance, whether following
 * it leads to detail questions or to the one question about the whole.
 */
export function expectedScope(row: { subtitles: "none" | "standard" | "auto"; spoken: Spoken }, pack: VarietyPack): Exclude<QuestionScope, "none"> {
  const scope = questionScope(row.subtitles === "standard" ? "publisher" : "auto", row.spoken, pack);
  return scope === "full" ? "full" : "gist";
}
