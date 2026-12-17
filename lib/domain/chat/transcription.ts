/**
 * What a speech model returns when it hears nothing.
 *
 * Whisper does not answer "silence" — it answers with the most likely sentence
 * given no evidence, which for German audio is reliably a broadcast subtitle
 * credit and for English a politeness. Measured on this project's own endpoint:
 * a pure tone came back as "Amen.", and silence from a synthetic microphone as
 * "Untertitelung des ZDF, 2020".
 *
 * Left alone, dictating into a muted microphone types a sentence the person
 * never said into their message. That is worse than saying nothing: it is the
 * machine inventing words and attributing them to them.
 *
 * A denylist is a blunt instrument, and it is the right one here. These strings
 * are not things anybody dictates — they are the model's failure mode written
 * down. Anything genuinely spoken passes through untouched.
 */

/** Matched after lowercasing and stripping punctuation and whitespace. */
const SILENCE_ARTEFACTS = [
  // German — subtitle credits, the dominant artefact.
  "untertitelung des zdf",
  "untertitel im auftrag des zdf",
  "untertitel von stephanie geiges",
  "untertitelung im auftrag des zdf",
  "vielen dank",
  "vielen dank fürs zuschauen",
  "vielen dank für die aufmerksamkeit",
  // English.
  "thank you",
  "thanks for watching",
  "you",
  "bye",
  // Both, and the one this project's own probe produced.
  "amen",
  "musik",
  "music",
  "applaus",
  "applause",
  "copyright wdr",
];

/** Digits and punctuation carry no signal here: "Untertitelung des ZDF, 2020". */
function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[0-9]/g, " ")
    .replace(/[^\p{L}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * True when the transcript is the model's silence artefact rather than speech.
 *
 * Only exact matches after normalisation. A prefix or substring rule would eat
 * "Vielen Dank für Ihre Hilfe, können Sie …", which is a real thing to dictate.
 */
export function looksLikeSilence(text: string): boolean {
  const t = normalise(text);
  if (!t) return true;
  return SILENCE_ARTEFACTS.includes(t);
}

/**
 * WHAT THE RECOGNISER SAID ABOUT ITS OWN ANSWER.
 *
 * The denylist above catches the artefacts somebody has already seen. Whisper
 * also reports, per segment of its answer, how sure it was: `avg_logprob`,
 * the mean log-probability of the words it wrote, and `no_speech_prob`, its
 * own estimate that the stretch held no speech at all. They came back on
 * every answer and were thrown away. They are the recogniser's confidence in
 * ITS transcript, never a mark for the speaker: a clear sentence the model
 * does not know is "unsure" exactly as a mumbled one is.
 */
export type Confidence = {
  /** Mean `avg_logprob` of the segments, weighted by their length in seconds. */
  logprob: number;
  /** The largest `no_speech_prob` of any segment. */
  noSpeech: number;
};

type Segment = { start?: unknown; end?: unknown; avg_logprob?: unknown; no_speech_prob?: unknown };

/** The confidence in a vendor's answer (`raw` from ai-kit's `transcribe`), or null when it carries no segments. */
export function confidenceOf(raw: unknown): Confidence | null {
  const list = (raw as { segments?: unknown } | null)?.segments;
  if (!Array.isArray(list)) return null;
  let weighted = 0;
  let seconds = 0;
  let noSpeech = 0;
  for (const s of list as Segment[]) {
    if (typeof s?.avg_logprob !== "number" || !Number.isFinite(s.avg_logprob)) continue;
    // A segment with no length still counts once: a one-word answer is all segment.
    const length = typeof s.start === "number" && typeof s.end === "number" && s.end > s.start ? s.end - s.start : 0.01;
    weighted += s.avg_logprob * length;
    seconds += length;
    if (typeof s.no_speech_prob === "number" && Number.isFinite(s.no_speech_prob)) noSpeech = Math.max(noSpeech, s.no_speech_prob);
  }
  return seconds > 0 ? { logprob: weighted / seconds, noSpeech } : null;
}

/**
 * WHERE "UNSURE" STARTS, chosen from what the recognisers answered on
 * 2026-12-17 (`scripts/speech-eval.ts --answers`, and single short clips
 * sent the same way), not from Whisper's own defaults:
 *
 *   - read speech, per utterance (FLEURS fr, it and de, 100 each, both
 *     recognisers; single German clips; single Zurich German clips written
 *     as Standard German): `logprob` never below −0.36, and none of these
 *     600 utterances is flagged by the rule below;
 *   - speech in the wrong language for the hint (French sent as German):
 *     −0.73 and −0.86;
 *   - no speech at all (silence, noise, a tone): −0.30 to −0.65, and those
 *     the denylist above does not already catch were below −0.5.
 *
 * `no_speech_prob` alone misleads: the larger model put up to 0.83 on real
 * sentences that had a pause in them (and the smaller one always answers 0). On those its `logprob` stayed above −0.18, while on silence and
 * noise it was 0.70 to 0.99 with `logprob` −0.32 to −0.38. So, like Whisper's
 * own silence rule, the two are read together.
 */
export const UNSURE_LOGPROB = -0.5;
export const SILENT_NO_SPEECH = 0.6;
export const SILENT_LOGPROB = -0.25;

/**
 * Was the recogniser unsure of its own answer? A low log-probability, or a
 * stretch it thought held no speech that it was not sure of either. False
 * when it said nothing about its confidence: no report is not doubt.
 */
export function machineUnsure(confidence: Confidence | null): boolean {
  if (!confidence) return false;
  return confidence.logprob < UNSURE_LOGPROB || (confidence.noSpeech > SILENT_NO_SPEECH && confidence.logprob < SILENT_LOGPROB);
}

/**
 * The language a take names for itself (`language` on the upload), as a
 * primary subtag (`fr`), or undefined for anything that is not one: the
 * recogniser then gets the reader's locale, as dictation always did.
 */
export function dictationLanguage(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const tag = raw.trim().toLowerCase();
  return /^[a-z]{2,3}$/.test(tag) ? tag : undefined;
}
