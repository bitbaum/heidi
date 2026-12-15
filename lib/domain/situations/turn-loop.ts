import type { Understood } from "../speaking/understood.ts";

/**
 * One spoken turn inside a situation run (S08), as a state machine: the other
 * side's line, the learner says theirs, a machine checks whether the MEANING
 * came across (`understood.ts`), and the other side answers aloud. The UI
 * (`turn-loop.tsx`) only draws a state and sends events; every rule is here.
 *
 *   prompt ──record──▶ recording ──taken──▶ checking ──heard same──▶ reply ──next──▶ done
 *     ▲                  │  unusable take       │ partly · nothing · failed   │
 *     │                  ▼                      ▼                             │
 *     └──────retry─── missed ◀──────────────────┘                             │
 *     ▲                                                                       │
 *     └────────────────────────── interrupt (cut the other side off) ◀────────┘
 *
 * WHAT IT REFUSES TO DO, which is the acceptance:
 *
 *   — LOSE THE TASK. «I didn't catch that» (`missed`) keeps the same task, the
 *     same cue and the attempts so far; retry, replay the cue, see the line,
 *     or move on. Nothing resets to the start of the run.
 *   — GIVE A SCORE. No state carries a mark, and the run's outcome is `done`
 *     or `skipped`, never right or wrong: a recogniser that writes Standard
 *     German cannot grade a dialect turn (HEIDI.md §7, §8), and a missed take
 *     is as likely the microphone as the learner.
 *
 * Pure: no clock, no audio, no network.
 */

/** Why a turn was not caught. Each is the machine's or the room's, never a verdict on the learner. */
export type MissedWhy = "take" | "meaning" | "network";

export type TurnState =
  /** The other side's line (the cue), and the meaning to get across. `playing`: the cue is being heard. */
  | { at: "prompt"; attempts: number; playing: boolean }
  | { at: "recording"; attempts: number }
  | { at: "checking"; attempts: number }
  /** Not caught: same task, no score. `shown`: the learner asked to see the line. */
  | { at: "missed"; attempts: number; why: MissedWhy; shown: boolean; playing: boolean }
  /** Caught: the other side answers aloud. `playing` while it does. */
  | { at: "reply"; attempts: number; heard: string; playing: boolean }
  | { at: "done"; attempts: number; outcome: "done" | "skipped" };

export type TurnEvent =
  | { kind: "record" }
  /** The recorder stopped; `usable` is speechkit's verdict on the delivery (long and loud enough). */
  | { kind: "taken"; usable: boolean }
  | { kind: "heard"; text: string; verdict: Understood }
  | { kind: "failed" }
  /** Play again: the cue on the prompt or after a miss, the reply after a catch. */
  | { kind: "replay" }
  /** The audio being played has ended or was stopped. */
  | { kind: "ended" }
  /** Cut the other side off, or a take, and speak (again) at once. */
  | { kind: "interrupt" }
  | { kind: "show" }
  | { kind: "retry" }
  | { kind: "next" }
  | { kind: "skip" };

export const TURN_START: TurnState = { at: "prompt", attempts: 0, playing: false };

export function turn(state: TurnState, event: TurnEvent): TurnState {
  const n = state.attempts;
  if (state.at === "done") return state;
  if (event.kind === "skip") return { at: "done", attempts: n, outcome: "skipped" };
  switch (state.at) {
    case "prompt":
      if (event.kind === "record" || event.kind === "interrupt") return { at: "recording", attempts: n + 1 };
      if (event.kind === "replay") return { ...state, playing: true };
      if (event.kind === "ended") return { ...state, playing: false };
      return state;
    case "recording":
      if (event.kind === "taken") return event.usable ? { at: "checking", attempts: n } : { at: "missed", attempts: n, why: "take", shown: false, playing: false };
      // Cut off mid-take: the take is dropped and the learner starts again.
      if (event.kind === "interrupt") return { at: "recording", attempts: n + 1 };
      return state;
    case "checking":
      if (event.kind === "heard") return event.verdict === "same" ? { at: "reply", attempts: n, heard: event.text, playing: true } : { at: "missed", attempts: n, why: "meaning", shown: false, playing: false };
      if (event.kind === "failed") return { at: "missed", attempts: n, why: "network", shown: false, playing: false };
      return state;
    case "missed":
      if (event.kind === "retry" || event.kind === "record" || event.kind === "interrupt") return { at: "recording", attempts: n + 1 };
      if (event.kind === "show") return { ...state, shown: true };
      if (event.kind === "replay") return { ...state, playing: true };
      if (event.kind === "ended") return { ...state, playing: false };
      return state;
    case "reply":
      if (event.kind === "replay") return { ...state, playing: true };
      if (event.kind === "ended") return { ...state, playing: false };
      // Barging in on the other side: stop it and say the turn again.
      if (event.kind === "interrupt") return { at: "recording", attempts: n + 1 };
      if (event.kind === "next") return { at: "done", attempts: n, outcome: "done" };
      return state;
  }
}

/** What the run records for the step: never right or wrong. */
export function turnOutcome(state: TurnState): "done" | "skipped" | null {
  return state.at === "done" ? state.outcome : null;
}

/** The lines a turn needs, by their place in the scene: the line before it (the cue) and after it (the reply), from the other side. */
export type TurnLines<L> = { cue: L | null; reply: L | null };

/**
 * The other side's line the learner's line follows (the nearest earlier line
 * of the other side in the same beat) and the one that answers it (the very
 * next line, when the other side says it in the same beat). Null where the
 * scene has none: the turn is then said into the quiet, and nothing is made up.
 */
export function turnLines<L extends { index: number; speaker: string; beat: number }>(lines: readonly L[], line: number): TurnLines<L> {
  const mine = lines.find((l) => l.index === line);
  if (!mine) return { cue: null, reply: null };
  const before = lines.filter((l) => l.index < line && l.beat === mine.beat && l.speaker !== mine.speaker);
  const next = lines.find((l) => l.index === line + 1);
  return {
    cue: before.at(-1) ?? null,
    reply: next && next.beat === mine.beat && next.speaker !== mine.speaker ? next : null,
  };
}
