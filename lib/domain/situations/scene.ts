import type { DisplayScene } from "../../situations/display.ts";
import type { Beat, SceneReviewState } from "../../situations/lines.ts";
import type { Direction, Reason, Register, Role } from "../../situations/pack.ts";
import { weakVerify } from "../practice/kinds/build.ts";
import type { BuildItem, PracticeItem, QuestionItem, VerifyItem } from "../practice/types.ts";
import { sayTasks, type SpeakingTask } from "../speaking/tasks.ts";

/**
 * One situation, as a guided run needs it: its lines in order, and for each
 * line the questions the practice engine already has about it.
 *
 * NOTHING IS WRITTEN HERE. Every question is one `PACK_ITEMS` already
 * contains, so an answer given in a run is recorded by the same `recordAnswer`
 * as an answer given in practice and lands in the same learner model. There is
 * one ledger; the run is a different ORDER through it.
 *
 * SCENE-PURE BY SELECTION. A question is taken only when everything it shows
 * is this scene's: the line it is about, and options that are German
 * meanings, another line's meaning from the SAME scene, or digits. "Which
 * reply fits" is left out, because its wrong replies are lines from other
 * scenes on purpose; a word's meaning question is left out, because it is
 * about a word and quotes the vocabulary page's sentence, not this line.
 *
 * Pure, and serialisable: built on the server (`scenes.ts`) and handed to the
 * screen, like the practice items.
 */

/** The questions that ask what a heard line means. */
export type FollowItem = QuestionItem | VerifyItem;

export type RunLine = {
  index: number;
  target: string;
  bridge: string;
  direction: Direction;
  speaker: Role;
  addressee: Role;
  register?: Register;
  /** The line of this scene it is a fitting reply to. */
  answers?: number;
  beat: number;
  reviewed: boolean;
};

/**
 * Why a heard line is shown without a question.
 *
 * `weak` — its only question is a «Stimmt das?» whose wrong meaning gives
 * itself away (`weakVerify`). Asking it would be a tap, not a check, so the
 * line is read and nothing is claimed about it.
 */
export type ReadOnlyReason = "weak";

export type RunScene = {
  id: string;
  domain: string;
  reasons: readonly Reason[];
  lines: readonly RunLine[];
  beats: readonly Beat[];
  review: SceneReviewState;
  /** Per heard line that can be asked about: its questions, authored ones first. */
  follow: readonly { line: number; items: readonly FollowItem[] }[];
  /** The heard lines with no question worth asking. */
  readOnly: readonly { line: number; why: ReadOnlyReason }[];
  /** One tap-to-build per `say` line of three to nine words. */
  build: readonly BuildItem[];
  /** One say-aloud task per `say` line: the speaking screen's own tasks, for this scene only. */
  speak: readonly SpeakingTask[];
};

const AUTHORED_FOLLOW = new Set<PracticeItem["kind"]>(["gist", "clock"]);

function lineOf(item: PracticeItem, scene: string): number | undefined {
  const source = item.source;
  return source.kind === "situation" && source.scene === scene ? source.line : undefined;
}

export function runSceneOf(scene: DisplayScene, items: readonly PracticeItem[]): RunScene {
  const lines: RunLine[] = scene.phrases.map((phrase, index) => ({
    index,
    target: phrase.target,
    bridge: phrase.bridge,
    direction: phrase.direction,
    speaker: phrase.speaker,
    addressee: phrase.addressee,
    ...(phrase.register ? { register: phrase.register } : {}),
    ...(phrase.answers !== undefined ? { answers: phrase.answers } : {}),
    beat: phrase.beat,
    reviewed: phrase.reviewed,
  }));

  const own = items.filter((item) => lineOf(item, scene.id) !== undefined);
  const about = (line: number) => own.filter((item) => lineOf(item, scene.id) === line);

  const follow: { line: number; items: FollowItem[] }[] = [];
  const readOnly: { line: number; why: ReadOnlyReason }[] = [];
  for (const line of lines) {
    if (line.direction !== "hear") continue;
    const here = about(line.index);
    // An authored question must be about the line as it is said in this scene.
    const authored = here.filter(
      (item): item is QuestionItem => AUTHORED_FOLLOW.has(item.kind) && (item as QuestionItem).said === line.target,
    );
    const checks = here.filter((item): item is VerifyItem => item.kind === "verify" && !weakVerify(item));
    const questions: FollowItem[] = [...authored, ...checks];
    if (questions.length > 0) follow.push({ line: line.index, items: questions });
    else readOnly.push({ line: line.index, why: "weak" });
  }

  return {
    id: scene.id,
    domain: scene.domain,
    reasons: scene.reasons,
    lines,
    beats: scene.beats,
    review: scene.review,
    follow,
    readOnly,
    build: own.filter((item): item is BuildItem => item.kind === "build"),
    speak: sayTasks([scene]),
  };
}

/**
 * The part of a scene that progress is counted against: which heard lines can
 * be asked about, and by which questions. Small enough to send for every
 * scene at once, which the list of situations needs.
 */
export type SceneOutline = {
  id: string;
  domain: string;
  reasons: readonly Reason[];
  lines: number;
  hear: number;
  say: number;
  askable: readonly { line: number; ids: readonly string[] }[];
};

export function outlineOf(scene: RunScene): SceneOutline {
  const hear = scene.lines.filter((line) => line.direction === "hear").length;
  return {
    id: scene.id,
    domain: scene.domain,
    reasons: scene.reasons,
    lines: scene.lines.length,
    hear,
    say: scene.lines.length - hear,
    askable: scene.follow.map(({ line, items }) => ({ line, ids: items.map((item) => item.id) })),
  };
}
