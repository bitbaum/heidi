/**
 * Reviewed native audio in a guided run (S04): which recordings a line of the
 * run plays, and whether its text waits until the learner has answered.
 *
 * THE RECORDINGS ARE PEOPLE. Only approved ones reach a browser
 * (`voicesOf` in `lib/domain/review/recordings.ts`), each a person who speaks
 * the variety saying exactly this wording. A line nobody has said keeps the
 * text path it always had, unless the course's machine voice speaks the
 * course's own language (`lib/voice/read-aloud.ts`: Swiss French, Italian,
 * Standard German; never a dialect, never an English gloss). Then the line is
 * heard in that voice, labelled as a machine, by the same rules.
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
  | { mode: "audio"; voices: HeardVoice[]; listenFirst: boolean }
  /** No recording, and the course's machine voice reads the line; `listenFirst` as for a recording. */
  | { mode: "machine"; listenFirst: boolean };

/** The recordings of one line, each once, in the order the server gave them. */
export function voicesOfLine(voices: readonly HeardVoice[], line: number): HeardVoice[] {
  const seen = new Set<string>();
  return voices.filter((v) => v.line === line && !seen.has(v.id) && (seen.add(v.id), true));
}

/**
 * How a step of the run is met: by ear first, by ear beside the text, or by
 * text alone. `machine`: this device's voice can read the line itself
 * (`readAloud` reads the target and the device has a voice for it). A person
 * comes before the machine.
 */
export function hearingOf(step: HeardStep, voices: readonly HeardVoice[] | null, machine = false): Hearing {
  if (voices === null) return { mode: "pending" };
  const mine = voicesOfLine(voices, step.line);
  const listenFirst = step.question != null && !step.which;
  if (mine.length > 0) return { mode: "audio", voices: mine, listenFirst };
  return machine ? { mode: "machine", listenFirst } : { mode: "text" };
}

/** Whether the line's text is on the screen now. */
export function textShown(hearing: Hearing, state: { answered: boolean; asked: boolean }): boolean {
  if (hearing.mode === "pending") return state.answered;
  if (hearing.mode === "text" || !hearing.listenFirst) return true;
  return state.answered || state.asked;
}
