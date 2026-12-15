/**
 * Reviewed native audio in a guided run (S04): which recordings a line of the
 * run plays, and whether its text waits until the learner has answered.
 *
 * THE RECORDINGS ARE PEOPLE. Only approved ones reach a browser
 * (`voicesOf` in `lib/domain/review/recordings.ts`), each a person who speaks
 * the variety saying exactly this wording. A line nobody has said keeps the
 * text path it always had: there is no device voice standing in.
 *
 * LISTEN FIRST, THEN READ. With a recording, a line that has a question about
 * its meaning is HEARD first: the question is asked before the text is shown,
 * and the text (and after the answer, its German) is one tap away for whoever
 * wants the support. One learner completes the step by ear, another with the
 * text; neither is held up.
 *
 * Not for «which one is the variety?»: there the Zurich line is the answer
 * among look-alikes, and playing it first would only add a clue the written
 * options do not have. It plays after the answer, like a line only read.
 */

/** One approved recording of one line, as `/api/review/voices` lists it. */
export type HeardVoice = { id: string; line: number; origin?: string };

/** What one step needs to decide: its line, whether it asks something, and how. */
export type HeardStep = { line: number; question: unknown; which?: unknown };

export type Hearing =
  /** The voices are still being asked for: decide nothing yet, show nothing that would have to be taken back. */
  | { mode: "pending" }
  /** No recording of this line: the line is read, as it always was. */
  | { mode: "text" }
  /** Recordings to play; `listenFirst`: the text waits for the answer or for a tap. */
  | { mode: "audio"; voices: HeardVoice[]; listenFirst: boolean };

/** The recordings of one line, each once, in the order the server gave them. */
export function voicesOfLine(voices: readonly HeardVoice[], line: number): HeardVoice[] {
  const seen = new Set<string>();
  return voices.filter((v) => v.line === line && !seen.has(v.id) && (seen.add(v.id), true));
}

/** How a step of the run is met: by ear first, by ear beside the text, or by text alone. */
export function hearingOf(step: HeardStep, voices: readonly HeardVoice[] | null): Hearing {
  if (voices === null) return { mode: "pending" };
  const mine = voicesOfLine(voices, step.line);
  if (mine.length === 0) return { mode: "text" };
  return { mode: "audio", voices: mine, listenFirst: step.question != null && !step.which };
}

/** Whether the line's text is on the screen now. */
export function textShown(hearing: Hearing, state: { answered: boolean; asked: boolean }): boolean {
  if (hearing.mode === "pending") return state.answered;
  if (hearing.mode === "text" || !hearing.listenFirst) return true;
  return state.answered || state.asked;
}
