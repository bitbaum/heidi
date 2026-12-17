/**
 * THE SEAM FOR PRE-GENERATED AUDIO: a file made on the server for a line of a
 * course, so hearing it does not depend on which voices the learner's device
 * has. Every «Listen» control asks here first and falls back to the device's
 * voice (`voice/listen-line.tsx`).
 *
 * A stub until the generated files exist (branch r2-audio supplies the real
 * lookup): null means «no file», and the device voice reads the line.
 * `text` is what `readAloud` hands a voice, so a file is keyed by exactly the
 * words it says.
 */
export function audioFor(course: string, text: string): string | null {
  void course;
  void text;
  return null;
}
