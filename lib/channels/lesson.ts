/**
 * The order of a listening lesson, as a reducer.
 *
 *   before  — nothing asked yet
 *   gist    — the one question about the whole is on screen BEFORE the first
 *             listen, so the learner listens for something; they listen, then
 *             answer it
 *   detail  — second listen, with the detail questions; only where the
 *             policy allows them (scope "full")
 *   done    — the count, the lines to replay, and the transcript
 *
 * THE TRANSCRIPT COMES AFTER THE ATTEMPT. Reading along is reading, not
 * listening; so the text opens by itself only at "done". It can always be
 * opened before that by asking for it — somebody who cannot hear the piece,
 * or cannot hear it today, is not locked out of the lesson — and that choice
 * is remembered for the lesson, not held against anyone.
 *
 * NO SCORE. `tally` is a count with a denominator, and `missed` is which
 * lines to hear again.
 *
 * Pure: the component holds the players and the storage, and this file says
 * what happens next.
 */
export type Stage = "before" | "gist" | "detail" | "done";

/** What a set looks like from here: how many questions, and whether detail is asked. */
export type LessonShape = { scope: "full" | "gist"; detail: number };

export type LessonState = {
  stage: Stage;
  /** Index 0 is the gist question, then the detail questions in order. */
  chosen: (number | null)[];
  /** How often a line or the clip was played again. */
  replays: number;
  /** The learner asked for the text before the end. */
  transcriptOpen: boolean;
};

export type LessonEvent =
  | { type: "start" }
  | { type: "answer"; index: number; option: number }
  | { type: "second-listen" }
  | { type: "replay" }
  | { type: "show-transcript" }
  | { type: "hide-transcript" }
  | { type: "again" };

/** What the browser keeps about one piece (`video-store.ts`). */
export type LessonRecord = { chosen: (number | null)[]; done: boolean; started?: boolean; replays?: number };

export const BLANK: LessonState = { stage: "before", chosen: [], replays: 0, transcriptOpen: false };

const total = (shape: LessonShape) => 1 + (shape.scope === "full" ? shape.detail : 0);
const answered = (value: number | null | undefined): value is number => value !== null && value !== undefined;

function stageOf(chosen: readonly (number | null)[], shape: LessonShape, onDetail: boolean): Stage {
  const count = total(shape);
  if (count > 0 && chosen.length >= count && chosen.slice(0, count).every(answered)) return "done";
  if (!answered(chosen[0])) return "gist";
  return onDetail || chosen.slice(1).some(answered) ? "detail" : "gist";
}

/**
 * Where a lesson stands when the page opens, from what the browser kept.
 *
 * Answers given to a LONGER set than this one were given to other questions
 * — the set was written again under a narrower scope — and are not a record.
 */
export function resume(record: LessonRecord | null | undefined, shape: LessonShape): LessonState {
  if (!record || record.chosen.length > total(shape)) return BLANK;
  const replays = typeof record.replays === "number" && record.replays > 0 ? Math.floor(record.replays) : 0;
  if (record.done) return { stage: "done", chosen: record.chosen, replays, transcriptOpen: false };
  if (!record.started && !record.chosen.some(answered)) return BLANK;
  return { stage: stageOf(record.chosen, shape, false), chosen: record.chosen, replays, transcriptOpen: false };
}

export function reduce(state: LessonState, event: LessonEvent, shape: LessonShape): LessonState {
  switch (event.type) {
    case "start":
    case "again":
      return { stage: "gist", chosen: [], replays: 0, transcriptOpen: false };
    case "answer": {
      const { index, option } = event;
      // The gist question is answered in its stage, a detail question in
      // its own; an answer is given once.
      const allowed = (state.stage === "gist" && index === 0) || (state.stage === "detail" && index >= 1 && index < total(shape));
      if (!allowed || answered(state.chosen[index]) || !Number.isInteger(option) || option < 0) return state;
      const chosen = [...state.chosen];
      while (chosen.length < total(shape)) chosen.push(null);
      chosen[index] = option;
      return { ...state, chosen, stage: stageOf(chosen, shape, state.stage === "detail") };
    }
    case "second-listen":
      if (state.stage !== "gist" || !answered(state.chosen[0]) || shape.scope !== "full") return state;
      return { ...state, stage: "detail" };
    case "replay":
      return state.stage === "before" ? state : { ...state, replays: state.replays + 1 };
    case "show-transcript":
      return { ...state, transcriptOpen: true };
    case "hide-transcript":
      return { ...state, transcriptOpen: false };
  }
}

/** The text is on screen at the end, or earlier because it was asked for. */
export function transcriptVisible(state: LessonState): boolean {
  return state.stage === "done" || state.transcriptOpen;
}

/** What goes back into the browser's store. */
export function toRecord(state: LessonState): LessonRecord {
  return { chosen: state.chosen, done: state.stage === "done", started: state.stage !== "before", replays: state.replays };
}

/** How many were answered as it was said, out of how many asked. */
export function tally(state: LessonState, answers: readonly number[]): { right: number; total: number } {
  return { right: answers.filter((answer, i) => state.chosen[i] === answer).length, total: answers.length };
}

/** The lines behind every question answered otherwise than it was said, in order. */
export function missed(state: LessonState, questions: readonly { answer: number; evidence: readonly number[] }[]): number[] {
  const lines = new Set<number>();
  questions.forEach((q, i) => {
    const c = state.chosen[i];
    if (answered(c) && c !== q.answer) for (const line of q.evidence) lines.add(line);
  });
  return [...lines].sort((a, b) => a - b);
}
