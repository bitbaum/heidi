/**
 * Whether, and how, to correct what the learner produced.
 *
 * Correction is the feature every language product ships and almost every one
 * gets wrong, in one of two directions. Correct nothing and the learner
 * repeats a mistake until it sets. Correct everything and they stop
 * volunteering anything, which removes the production the correction was for.
 * So it is a SETTING, defaulting to the middle.
 *
 * Three rules sit above the setting and cannot be turned on by it. Each one
 * is here because the alternative is not merely unhelpful, it is false.
 *
 * 1. SPELLING IS NEVER CORRECTED. §6 already binds this for the text gate and
 *    the reason is the language, not our politeness: Zurich German has no
 *    standard orthography. `nöd`, `nööd` and `nid` are choices a native writer
 *    makes. Telling somebody their spelling is wrong in a variety that has no
 *    right spelling is inventing an authority and then enforcing it.
 *
 * 2. PRONUNCIATION IS NEVER SCORED. §8 forbids "93% native pronunciation" as
 *    speech-score theatre, and the pipeline makes the ban structural rather
 *    than principled: what arrives here is TEXT, produced by a recogniser.
 *    Notice that this module takes no audio, no confidence values and no
 *    phoneme alignment — there is nothing to score with. Adding a number would
 *    mean inventing one.
 *
 * 3. A TRANSCRIPT'S FORMS BELONG TO THE MACHINE, NOT THE SPEAKER. This is the
 *    one that is easy to get wrong, and it silently ruins the feature. Swiss
 *    German speech recognition — §7, and the /technology page's numbers —
 *    transcribes dialect INTO Standard German, because that is what every
 *    corpus was built to do. So a learner who says a sentence in flawless
 *    Zurich German gets back a Standard German transcript containing `ist`
 *    and `nicht` and very possibly a `ß`, none of which they said. Running the
 *    variety gate over that flags the RECOGNISER and bills it to the learner:
 *    they would be corrected, confidently and in detail, for saying something
 *    correctly. Nothing in the transcript is evidence about which forms they
 *    used, so nothing in the transcript may be corrected for its variety.
 *
 * Rule 3 leaves a real gap and the honest thing is to name it rather than
 * paper over it: Heidi cannot tell a learner whether they SPOKE good Zurich
 * German. Nothing can, reliably, today. What she can do with speech is
 * understand it and answer — which is the thing the learner actually came for,
 * and is what §2 calls exposure that does not withdraw.
 */

export type CorrectionLevel =
  /** Say nothing. For somebody who wants to be understood, not taught. */
  | "off"
  /**
   * Only what is not a form of the language at all. The default: it catches
   * the things that would be wrong in any Swiss German, and stays silent on
   * every regional judgement, which is where confident correction is most
   * often simply provincial.
   */
  | "blocking"
  /**
   * Also forms belonging to another variety — Bernese in a Zurich sentence.
   * For somebody deliberately working on Zurich German specifically, and
   * still never spelling, and still never pronunciation.
   */
  | "all";

export const DEFAULT_CORRECTION: CorrectionLevel = "blocking";

export function isCorrectionLevel(value: unknown): value is CorrectionLevel {
  return value === "off" || value === "blocking" || value === "all";
}
