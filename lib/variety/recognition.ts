/**
 * RECOGNITION LESSONS (A08): hearing another dialect, not learning to speak it.
 *
 * A learner of Zurich German meets Bernese at work, on the radio, from a
 * colleague. A recognition lesson plays real Bernese speech and labels where
 * it differs from what the learner was taught («nume» where Zurich says
 * «nur»), so the difference is recognised, not imitated.
 *
 * WHY IT SHIPS EMPTY. Everything in a lesson is a claim about a dialect this
 * project has no speaker of. So the type is the contract and nothing more:
 * - every clip is SOURCED audio: a recording with its source and licence,
 *   never synthesised speech (a voice asked for Bernese returns whatever
 *   it returns; `lib/voice/variety.ts`);
 * - every difference is LABELLED with the taught form it differs from, and
 *   says which clip it is heard in;
 * - TWO speaker reviews, by two different speakers of the dialect, both of
 *   which accepted the lesson.
 * `admissible` refuses anything short of that, and `RECOGNITION_LESSONS`
 * holds only what it admits (`recognition.test.ts`). No Bernese is written
 * here, because nobody here can vouch for it.
 */

/** A dialect area of the atlas grid (`ZURICH_GERMAN.family.areas`), e.g. `baerndueuetsch`. */
export type AreaId = string;

export type SourcedClip = {
  id: string;
  /** Where the recording is from: an archive id, a corpus entry, a URL. Never a voice model. */
  source: string;
  /** The licence the recording may be used under. */
  licence: string;
  /** The words as spoken, in the source's or the reviewers' transcription. */
  transcript: string;
  /** The audio file this build serves, once a clip is admitted. */
  audio: string;
};

export type RegionalDifference = {
  /** The form as heard in the clip. */
  heard: string;
  /** The form the learner's course teaches for the same thing. */
  taught: string;
  /** What kind of difference it is, for the label. */
  kind: "word" | "sound" | "grammar";
  /** The clip it is heard in. */
  clip: string;
};

export type SpeakerReview = {
  /** Who reviewed: a reviewer id, not a name in the repository. */
  reviewer: string;
  /** The dialect area they speak, as they said it. */
  speaks: AreaId;
  /** ISO date. */
  at: string;
  verdict: "accepted" | "rejected";
};

export type RecognitionLesson = {
  id: string;
  /** The dialect heard. */
  area: AreaId;
  /** The course whose learners it is for, whose taught forms `taught` names. */
  forCourse: string;
  clips: readonly SourcedClip[];
  differences: readonly RegionalDifference[];
  /** Two slots: a lesson is admitted with two accepting reviews by different speakers of `area`. */
  reviews: readonly [SpeakerReview?, SpeakerReview?];
};

/** Synthesised speech in a `source` is not a source. */
const SYNTHETIC = /\b(tts|text-to-speech|synthes|voice model|generated)\b/i;

/** Why a lesson may not ship; empty when it may. */
export function problemsOf(lesson: RecognitionLesson): string[] {
  const problems: string[] = [];
  if (lesson.clips.length === 0) problems.push("no clip");
  for (const clip of lesson.clips) {
    if (!clip.source.trim()) problems.push(`clip ${clip.id} has no source`);
    else if (SYNTHETIC.test(clip.source)) problems.push(`clip ${clip.id} is synthesised, not sourced`);
    if (!clip.licence.trim()) problems.push(`clip ${clip.id} has no licence`);
    if (!clip.audio.trim()) problems.push(`clip ${clip.id} has no audio`);
    if (!clip.transcript.trim()) problems.push(`clip ${clip.id} has no transcript`);
  }
  if (lesson.differences.length === 0) problems.push("no labelled difference");
  const clips = new Set(lesson.clips.map((c) => c.id));
  for (const d of lesson.differences) {
    if (!d.heard.trim() || !d.taught.trim()) problems.push(`difference ${d.heard || "?"} is not labelled with both forms`);
    if (!clips.has(d.clip)) problems.push(`difference ${d.heard} points at no clip`);
    else if (!lesson.clips.find((c) => c.id === d.clip)!.transcript.includes(d.heard)) problems.push(`difference ${d.heard} is not in its clip`);
  }
  const accepted = lesson.reviews.filter((r): r is SpeakerReview => Boolean(r) && r!.verdict === "accepted" && r!.speaks === lesson.area);
  if (new Set(accepted.map((r) => r.reviewer)).size < 2) problems.push("fewer than two accepting reviews by speakers of the dialect");
  if (lesson.reviews.some((r) => r?.verdict === "rejected")) problems.push("a speaker rejected it");
  return problems;
}

export function admissible(lesson: RecognitionLesson): boolean {
  return problemsOf(lesson).length === 0;
}

/** Bernese recognition lessons for Zurich German learners. Empty until speakers review sourced audio. */
export const BERNESE_RECOGNITION: readonly RecognitionLesson[] = [];

/** Every recognition lesson this build ships; the test refuses one that is not admissible. */
export const RECOGNITION_LESSONS: readonly RecognitionLesson[] = [...BERNESE_RECOGNITION];
