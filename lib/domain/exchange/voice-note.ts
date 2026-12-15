/**
 * VOICE NOTES IN THE EXCHANGE: the rule, written before the code (PRD T04).
 *
 *   WHO HEARS IT   the one other person of the conversation, and nobody
 *                  else: the audio is served only after the same check as
 *                  reading the conversation (`voice.ts`, `voiceAudio`).
 *   HOW LONG       VOICE_NOTE_RETENTION_DAYS from sending. Then the audio is
 *                  deleted and the line says the note has expired. Swept
 *                  when somebody next sends something; no timer.
 *   WHEN IT GOES   with the conversation (the foreign key cascades), when
 *                  either deletes their exchange profile or account
 *                  (`erase.ts`), and when a reported person is removed.
 *   NOT BEFORE     the other person has written EARLY_REPLIES lines: audio
 *                  cannot pass the tone gate or the contact filter, so it
 *                  waits until the conversation is not a stranger's anymore.
 *   WORDS          only when the listener taps for them, sent once to the
 *                  transcription vendor, shown only to that listener as the
 *                  machine's interpretation, and never stored.
 *
 * The audio is kept like `line_recordings`: the bytes in the row, a type from
 * RECORDING_TYPES, at most VOICE_NOTE_MAX_BYTES. No imports from the service
 * here, so the service and the routes can both read the rule.
 */
export const VOICE_NOTE_RETENTION_DAYS = 30;
export const VOICE_NOTE_RETENTION_MS = VOICE_NOTE_RETENTION_DAYS * 24 * 60 * 60_000;
/** A minute is a voice note; longer is a call. */
export const VOICE_NOTE_MAX_MS = 60_000;
export const VOICE_NOTE_MIN_MS = 400;
/** Opus at a speaking voice's rate fits a minute well under this; the same cap as a recorded line. */
export const VOICE_NOTE_MAX_BYTES = 400 * 1024;

/** The line that carries a voice note is flagged `voice:<ms>`; its body is empty. */
export const VOICE_FLAG = "voice:";

export const voiceFlag = (durationMs: number) => `${VOICE_FLAG}${Math.round(durationMs)}`;

/** How long the note on a line is, from its flags; null for a line of words. */
export function voiceOf(flags: string): number | null {
  const mark = flags.split(",").find((f) => f.startsWith(VOICE_FLAG));
  const ms = mark ? Number(mark.slice(VOICE_FLAG.length)) : NaN;
  return Number.isInteger(ms) && ms >= 0 ? ms : null;
}
