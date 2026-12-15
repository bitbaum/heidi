/**
 * Synthetic voices and their review (S02): «A synthetic voice is labelled and
 * reviewed before becoming a teaching example.»
 *
 * Every synthetic voice Heidi can use is listed here with a REVIEW STATUS.
 * Whatever the status, it is LABELLED wherever it speaks (`syntheticLabel`):
 * a learner always knows a machine is talking. Only `approved` — a person who
 * speaks the variety listened and said this voice may model it — makes it a
 * teaching example (`mayTeach`); until then it may read a line aloud as a
 * convenience, never as the way the line sounds.
 *
 * A recorded person is a different thing with its own review
 * (`lib/domain/review/recordings.ts`); this list holds only machines.
 *
 * Nothing is approved today: nobody who speaks Zurich German has reviewed one,
 * and `capabilities.tts` in the Zurich pack is false for that reason. The day
 * a review happens, it is an edit to this list (who, when), with the date.
 */

import { VARIETY } from "../variety/active.ts";
import { siblingOf } from "../variety/pack.ts";

export type VoiceReview = "unreviewed" | "approved" | "rejected";

export type SyntheticVoice = {
  /** Heidi's own name for it; never a vendor's model name. */
  id: string;
  /** Which variety it is meant to speak (a pack tag), or the bridge it actually speaks. */
  speaks: string;
  /** What it really is, for the label: the device's voice or the server's. */
  kind: "device" | "server";
  review: VoiceReview;
  /** Who reviewed it and when; required for anything but `unreviewed`. */
  reviewedBy?: string;
  reviewedAt?: string;
};

/**
 * The machines that can read a line aloud in Heidi today (`lib/voice/speaker.ts`):
 * the device's voice, and the server voice for a device without one
 * (`lib/voice/server-tts.ts`). Both speak the course's bridge (its sibling
 * standard, from the pack), not the variety; neither is reviewed.
 */
const BRIDGE_TAG = (siblingOf(VARIETY) ?? VARIETY.bridges[0])?.tag ?? VARIETY.tag;

export const SYNTHETIC_VOICES: readonly SyntheticVoice[] = [
  { id: "device-bridge", speaks: BRIDGE_TAG, kind: "device", review: "unreviewed" },
  { id: "server-bridge", speaks: BRIDGE_TAG, kind: "server", review: "unreviewed" },
];

export function voiceById(id: string, voices: readonly SyntheticVoice[] = SYNTHETIC_VOICES): SyntheticVoice | undefined {
  return voices.find((v) => v.id === id);
}

/** Whether this voice may be offered as how a line of `variety` SOUNDS: reviewed, approved, for that variety. */
export function mayTeach(voice: SyntheticVoice | undefined, variety: string): boolean {
  return Boolean(voice && voice.review === "approved" && voice.reviewedBy && voice.reviewedAt && voice.speaks === variety);
}

/** Which label a synthetic voice carries where it speaks: always synthetic, and «not reviewed» until it is. */
export function syntheticLabel(voice: SyntheticVoice | undefined): "synthetic-reviewed" | "synthetic-unreviewed" {
  return voice?.review === "approved" ? "synthetic-reviewed" : "synthetic-unreviewed";
}

/** Whether any approved synthetic voice teaches `variety`: what the scorecard's S02-voice gate may count. */
export function reviewedSyntheticFor(variety: string, voices: readonly SyntheticVoice[] = SYNTHETIC_VOICES): boolean {
  return voices.some((v) => mayTeach(v, variety));
}
