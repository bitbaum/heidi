import { seeded, shuffled } from "../practice/random.ts";
import type { Role } from "../../situations/pack.ts";
import type { Activity } from "../exchange/activity.ts";
import { lookalikeSets } from "../../variety/lookalike.ts";
import { bridgeGrammar, type VarietyPack } from "../../variety/pack.ts";
import { inPack } from "../../variety/scope.ts";
import { failures } from "../questions/standard.ts";
import { courseWritten } from "../situations/scene.ts";

/**
 * The first set of the line's look-alikes in the course's pack that meets the
 * standard with its bridge meaning as the prompt, or null. Run inside the
 * pack's scope (`duoOf`), so the words the course writes are its own.
 */
function versionsOf(pack: VarietyPack, target: string, bridge: string, key: string): string[] | null {
  for (const set of lookalikeSets(target, pack, `duo:${key}`, { written: courseWritten() })) {
    const options = [target, ...set.map((l) => l.line)];
    if (failures({ prompt: bridge, options, answer: 0 }, { grammar: bridgeGrammar(pack) }).length === 0) return options.slice(1);
  }
  return null;
}

/**
 * THE COOPERATIVE DIALOGUE GAME (G02): two people complete one exchange of a
 * course's authored pair activity together (T02, `exchange/activity.ts`) —
 * the activity's solo situation, one part of it, line by line in the scene's
 * own order — and share one score: the turns completed without help.
 *
 * A TURN. The seat whose line it is sees its Standard German meaning and
 * picks, of three lines of the same scene, the one that says it. Every option
 * is a real line of the course, said by the same side of the scene, so no
 * wrong answer is invented and exactly one says that meaning. Showing the
 * line (a hint) completes the turn with help; so does a second try, because
 * the first wrong pick already told the player one line that is not it.
 *
 * TOGETHER OR ALONE. `pair`: both seats are people, at one screen, passing
 * it on when the seat changes. `solo`: the learner takes one seat and the
 * other is played from the course lines — its line is shown and heard (a
 * person's recording, or the machine reading the meaning, labelled), and
 * nothing is scored for it. Either way the score counts only turns a person
 * took, and the missed lines are listed with their meaning at the end, with
 * the way to practise them alone.
 *
 * Pure: lines and a seed in, a state machine out.
 */
export type DuoLine = { index: number; target: string; bridge: string; speaker: Role };

export type DuoTurn = {
  line: number;
  seat: Role;
  /** Zurich lines of the same scene, same side; one of them is this turn's. */
  options: string[];
  answer: number;
  /** The meaning shown as the task. */
  bridge: string;
};

export type DuoMode = "pair" | "solo";

/** How many lines a turn offers: the right one and two others. */
export const DUO_OPTIONS = 3;

/**
 * The turns of one exchange: every line of `part`, in order, each with its
 * options. Distractors are the same side's other lines of the whole scene
 * (another side's line would give itself away by who says it), drawn by the
 * seed, so both people of a pair see the same board.
 */
export function duoTurns(
  lines: readonly DuoLine[],
  part: { from: number; to: number },
  seed: number,
  versions: (line: DuoLine) => readonly string[] | null = () => null,
): DuoTurn[] {
  const random = seeded(seed);
  return lines
    .filter((l) => l.index >= part.from && l.index <= part.to)
    .map((line) => {
      // VERSIONS OF THE LINE ITSELF where it has them (2026-12-16): beside two
      // other lines of the scene, the right one matched the German shown word
      // for word, and every turn of the course's only activity was answered so.
      const own = versions(line);
      if (own && own.length >= DUO_OPTIONS - 1) {
        const options = shuffled([line.target, ...own], random);
        return { line: line.index, seat: line.speaker, options, answer: options.indexOf(line.target), bridge: line.bridge };
      }
      const same = lines.filter((l) => l.index !== line.index && l.speaker === line.speaker && l.target !== line.target && l.bridge !== line.bridge);
      const others = same.length >= DUO_OPTIONS - 1 ? same : [...same, ...lines.filter((l) => l.speaker !== line.speaker && l.target !== line.target && l.bridge !== line.bridge)];
      const wrong = [...new Set(shuffled(others, random).map((l) => l.target))].slice(0, DUO_OPTIONS - 1);
      const options = shuffled([line.target, ...wrong], random);
      return { line: line.index, seat: line.speaker, options, answer: options.indexOf(line.target), bridge: line.bridge };
    });
}

export type TurnOutcome = "clean" | "helped" | "played";

export type DuoState = {
  mode: DuoMode;
  /** The seat a solo learner takes; in a pair both are people. */
  mine: Role;
  turns: readonly DuoTurn[];
  at: number;
  /** Per turn taken so far: clean (no help), helped (a hint or a second try), or played by the course. */
  outcomes: TurnOutcome[];
  /** The turn on screen: a wrong pick so far, a hint shown. */
  wrong: number[];
  hinted: boolean;
};

export function startDuo(turns: readonly DuoTurn[], mode: DuoMode, mine: Role = "learner"): DuoState {
  return { mode, mine, turns, at: 0, outcomes: [], wrong: [], hinted: false };
}

/** Whether the turn on screen is a person's: always in a pair, only the learner's seat alone. */
export function personsTurn(state: DuoState): boolean {
  const turn = state.turns[state.at];
  return Boolean(turn) && (state.mode === "pair" || turn!.seat === state.mine);
}

export function duoOver(state: DuoState): boolean {
  return state.at >= state.turns.length;
}

export type DuoEvent = { kind: "pick"; index: number } | { kind: "hint" } | { kind: "next" };

function advance(state: DuoState, outcome: TurnOutcome): DuoState {
  return { ...state, at: state.at + 1, outcomes: [...state.outcomes, outcome], wrong: [], hinted: false };
}

/**
 * One step. A person's turn: a right pick ends it (clean unless a hint or a
 * wrong pick came first), a wrong pick is remembered and the turn stays, a
 * hint shows the line. The course's turn (alone): `next` moves on once it
 * has been heard. Anything else changes nothing.
 */
export function duo(state: DuoState, event: DuoEvent): DuoState {
  const turn = state.turns[state.at];
  if (!turn) return state;
  if (!personsTurn(state)) return event.kind === "next" ? advance(state, "played") : state;
  switch (event.kind) {
    case "hint":
      return { ...state, hinted: true };
    case "pick":
      if (event.index === turn.answer) return advance(state, state.hinted || state.wrong.length > 0 ? "helped" : "clean");
      if (event.index < 0 || event.index >= turn.options.length || state.wrong.includes(event.index)) return state;
      return { ...state, wrong: [...state.wrong, event.index] };
    case "next":
      return state;
  }
}

/** The shared score: turns people took without help, of the turns people took. */
export function duoScore(state: DuoState): { clean: number; taken: number } {
  const taken = state.outcomes.filter((o) => o !== "played");
  return { clean: taken.filter((o) => o === "clean").length, taken: taken.length };
}

/** The lines people needed help with, in order: what to practise alone. */
export function duoMissed(state: DuoState): DuoTurn[] {
  return state.turns.filter((_, i) => state.outcomes[i] === "helped");
}

/** The seed every exchange of an activity is laid out with: a pair at one screen and a solo learner see the same board. */
export function duoSeed(activityId: string): number {
  let h = 0;
  for (const ch of activityId) h = (Math.imul(h, 31) + ch.codePointAt(0)!) >>> 0;
  return h >>> 1;
}

/**
 * One activity's exchange for the game: its solo situation's FIRST part
 * (`partsOf`: what one sitting goes through), and which of the activity's
 * roles speaks each side. Null for an activity with no situation to play.
 * `pack` is the course's the activity belongs to (the request's).
 */
export function duoOf(
  activity: Activity,
  scene: { lines: readonly DuoLine[]; parts: readonly { from: number; to: number }[] } | undefined,
  pack: VarietyPack,
): { turns: DuoTurn[]; seats: Record<Role, string> } | null {
  const part = scene?.parts[0];
  if (!activity.solo || !scene || !part) return null;
  const turns = inPack(pack, () => duoTurns(scene.lines, part, duoSeed(activity.id), (line) => versionsOf(pack, line.target, line.bridge, String(line.index))));
  if (turns.length === 0) return null;
  const seats = activity.solo.seats ?? { other: activity.roles[0].id, learner: activity.roles[1].id };
  return { turns, seats: { ...seats } };
}

/**
 * The course's pair activities that can be played as a conversation for two:
 * those with a solo situation the course has a guided run of. The duo page
 * plays the first (or the one asked for); `/play` offers the door only where
 * there is one, so a course without any is not sent to an empty page.
 */
export function playableDuos(data: { guided: { activities?: readonly Activity[] }; runScenes: readonly { id: string }[] }): Activity[] {
  const runs = new Set(data.runScenes.map((scene) => scene.id));
  return (data.guided.activities ?? []).filter((activity) => activity.solo !== undefined && runs.has(activity.solo.situation));
}
