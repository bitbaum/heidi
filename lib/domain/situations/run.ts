import type { SceneReviewState } from "../../situations/lines.ts";
import type { Register, Role } from "../../situations/pack.ts";
import { meaningOf, shownMeaning, DEFAULT_BRIDGE_LEVEL, type BridgeLevel, type Glossary, type ShownMeaning } from "../meaning/meaning.ts";
import { urgency, type Memory } from "../practice/memory.ts";
import { subjectOf } from "../practice/subject.ts";
import { lineKey, type LearnerModel } from "../practice/model.ts";
import type { TranslateItem, BuildItem, PracticeItem } from "../practice/types.ts";
import type { SpeakingTask } from "../speaking/tasks.ts";
import type { NextSituation } from "./next.ts";
import { partToRun, type SituationProgress } from "./progress.ts";
import { outlineOf, type FollowItem, type Pick3, type RunScene, type Which, type WordAsk } from "./scene.ts";

/**
 * The guided run of ONE PART of a situation: about five minutes, in the order
 * the moment unfolds, recognition first.
 *
 *   brief     what this is, how many lines this time, how long, which part
 *   follow    each heard line that has a question worth asking, then the German;
 *             the lines between stand above it as the conversation so far
 *   your turn up to two lines to build from their words, one to say aloud
 *   replay    this part of the exchange once more, without the German
 *   ending    how much you followed, what to look at again, what is next
 *
 * A PART, NOT THE WHOLE. A run through all twenty lines was twenty-two steps,
 * seventeen of them the same «Stimmt das?» — a lesson, where the promise is
 * one sitting that ends earned. A run takes one part (`partsOf`: a beat of the
 * scene, or about eight heard lines); the next run takes the next part, found
 * from the ledger (`partToRun` — there is no second record of "parts done");
 * and when every part has been gone through, a run revisits the part with the
 * most lines missed or due.
 *
 * NOT THE SAME GESTURE NINE TIMES. Where a line can be asked in more than one
 * way — four meanings to choose from (authored), a meaning to judge («Stimmt
 * das?»), three meanings of the scene to choose from (`pickOf`) — the run
 * takes care that one shape does not come three times running, and that the
 * claims to judge are false about as often as true: a claim that is always
 * right teaches the learner to tap «Stimmt».
 *
 * WHY NOT A SITTING. A sitting on a scene draws eight questions, balanced by
 * kind and by what is due — the right machine for keeping forty things alive,
 * and the wrong one for meeting a situation: the handover came out as line 14,
 * then a typing task, then line 3. A situation has an order and the order is
 * content (`Situation.phrases`). This walks it.
 *
 * RECOGNITION FIRST, AND NOTHING TYPED. §1: understanding comes before
 * speaking. Every heard line is met as a line to follow. Production is two
 * lines at most, built from the line's own words — which this product can
 * mark — and then said aloud to the speaking screen's own task, which listens
 * for the meaning and never scores pronunciation.
 *
 * THE SAME LEDGER. A step that asks something carries the practice item it
 * asks (`ledgerItem`); the screen records the answer with `recordAnswer`,
 * exactly as practice does. So a run feeds the learner model, and progress
 * (`progress.ts`) is read from that model. The run itself stores only where
 * the learner is in it (`StoredRun`).
 *
 * DETERMINISTIC AND RESUMABLE. `planRun` is a function of the scene, the
 * learner's state and a seed. A stored run keeps its step ids, and
 * `resumeRun` rebuilds the same plan from them — not by planning again, since
 * the learner's state has moved on with every answer since.
 *
 * EVERY SCREEN ASKS SOMETHING. A heard line without a question worth asking
 * used to get a screen of its own that said so («Zu diesem Satz gibt es keine
 * Frage»): two in five heard lines of the Zurich course, four in five of the
 * Italian one, and the owner could not tell what those screens were for
 * (2026-12-31). Such a line is part of the conversation that leads to the next
 * task (`lead`), with its meaning, and never a step.
 *
 * NO AUDIO IS ASSUMED. There is no voice for this variety; a step is text.
 */

export type LearnerState = {
  model: LearnerModel;
  memory: Memory;
  now: Date;
  /** Which of a line's questions is asked. Defaults to `runSeed`: a new draw each time the scene has been asked more. */
  seed?: string;
  /** Which part to run, counted from 0. Defaults to `partToRun`: the first part still ahead of this learner. */
  part?: number;
  /** How good the learner said their German is: decides what `reveal.shown` holds. */
  bridge?: BridgeLevel;
  /** The glosses of the learner's own language for this course, when it has them. */
  glossary?: Glossary | null;
  /**
   * Subjects answered right today and not wrong today, on any screen
   * (`today.ts`). Such a line is not asked again: it stands in the
   * conversation before the next task (`lead`), unless its review is due.
   */
  knownToday?: ReadonlySet<string>;
};

/** What is shown once a heard line has been answered: the German, and the same in the learner's language. */
export type Reveal = {
  german: string;
  /** The line in the learner's meaning language, when the gloss set has it. */
  gloss?: string;
  /** German, gloss or both, by how good the learner's German is (`shownMeaning`). */
  shown: ShownMeaning;
  /** One Zurich word of the line and what it means, when the question carries one. */
  listen?: { word: string; means: string };
  /**
   * What the line does beyond its words, as a convention id — shown AFTER the
   * answer, never before: the question is about what was said, and a sentence
   * about what is usually meant would answer it.
   */
  convention?: string;
};

/** A heard line that is not asked about: said on the way to the next task, with what it means. */
export type LeadLine = { line: number; said: string; speaker: Role; german: string };

export type FollowStep = {
  kind: "follow";
  id: string;
  line: number;
  beat: number;
  /** What was said since the last task, in order: the conversation this question stands in. */
  lead: LeadLine[];
  /** The Zurich line, alone. */
  said: string;
  speaker: Role;
  register?: Register;
  /** The one question about it — the item the ledger keeps. */
  question: FollowItem;
  /**
   * Set when a «Stimmt das?» is asked the other way round: three meanings to
   * choose from (`pickOf`). The answer is still recorded against `question`.
   */
  pick?: Pick3;
  /**
   * Set when the line is asked through its one word a German reader does not
   * get for free (`WordAsk`). The answer is still recorded against `question`.
   */
  word?: WordAsk;
  /**
   * Set when `word` was already asked on an earlier line of this run: the
   * same word in a different line, the knowledge carried over (transfer).
   */
  transfer?: true;
  /**
   * Set when the line is asked as «which one is the variety?»: its German is
   * the question, and the line stands among its look-alikes (`Which`). Then
   * `said` is the ANSWER and is not shown until one is chosen.
   */
  which?: Which;
  reveal: Reveal;
};

export type BuildStep = {
  kind: "build";
  id: string;
  line: number;
  beat: number;
  /** What was said since the last question (`FollowStep.lead`): the turn it is the answer to. */
  lead: LeadLine[];
  item: BuildItem;
  /**
   * The same line as something to write, when the pack has it. HOW MUCH
   * EFFORT IS THE LEARNER'S CHOICE: tapping the words into order is the
   * quick way and asks only for the order; writing the line asks for every
   * form, and is what makes it stay. Never forced: the turn opens on the
   * tiles, and writing is one tap away for whoever wants it. Either way the
   * answer is recorded against `item`.
   */
  write?: TranslateItem;
  /** The heard line this one replies to, when a reply question pairs them. */
  after?: { line: number; said: string };
  /**
   * How this is put here, as a convention id (`say` conventions only). Shown
   * WITH the task: it is about how to word the line, which is the task.
   */
  convention?: string;
};

export type SpeakStep = {
  kind: "speak";
  id: string;
  line: number;
  /** Set when nothing is built first: the conversation this is said into. */
  lead: LeadLine[];
  /** The speaking screen's own task for this line. */
  task: SpeakingTask;
  /** The scene the speaking rotation is held to: `tasksFrom(scenes, scene)`. */
  scene: string;
};

export type ReplayStep = {
  kind: "replay";
  id: string;
  /** Which part this is the replay of, counted from 0. */
  part: number;
  /**
   * Every line of this PART in order, without the German.
   *
   * `met` says whether this run showed the line before the replay. It is false
   * for the learner's own lines beyond the two they built: in a scene that is
   * mostly things to say (the morning care is twelve of twenty) those are met
   * here for the first time, and a screen may want to let them be opened.
   */
  lines: { index: number; target: string; speaker: Role; beat: number; met: boolean }[];
};

export type RunStep = FollowStep | BuildStep | SpeakStep | ReplayStep;

/** What the run could not offer for this scene, and so does not claim. */
export type Shortfall =
  | { kind: "read-only"; lines: number[] }
  | { kind: "build"; have: number; want: number }
  | { kind: "speak"; have: number; want: number };

export type RunBrief = {
  /** The scene id: its title and its one sentence are the dictionaries' (`situations.scenes`). */
  scene: string;
  /** Which part this run is, counted from 0, and how many the situation has. */
  part: number;
  parts: number;
  /** The heard lines THIS run goes through: the figure the opener prints. */
  follow: number;
  /** The whole situation: all its lines, and how many of them are heard and said. */
  lines: number;
  hear: number;
  say: number;
  /** Heard lines the run asks about. */
  askable: number;
  minutes: number;
  /** Whether a speaker of the variety has read the scene. The screen prints it. */
  review: SceneReviewState;
};

export type RunPlan = {
  scene: string;
  seed: string;
  /** Which part of the situation, counted from 0. */
  part: number;
  brief: RunBrief;
  steps: RunStep[];
  /** Empty for a full run. */
  shortfall: Shortfall[];
};

/** How many lines the learner builds, at most. Two: the run is about following. */
export const TURN_BUILD = 2;

/**
 * How many the learner builds where the part has little to ask: with fewer
 * than `FEW_ASKED` questions about what was heard, the sitting is the
 * learner's own lines instead. A course whose content is young has a real
 * sitting this way, not two taps between things to read.
 */
export const TURN_BUILD_MORE = 4;
export const FEW_ASKED = 3;

/** How many lines the learner says aloud, at most. One: it is the last thing before the replay. */
export const TURN_SPEAK = 1;

/**
 * What each kind of step is taken to cost, in seconds. An estimate, said as
 * "about": a line is read, its question read and answered, its German read;
 * a line is built from seven or eight tiles; a line is said, and listened to.
 */
export const STEP_SECONDS = { follow: 20, read: 6, build: 40, speak: 45, replayLine: 3 } as const;

/** The same shape of question this many times running, and no more, where the line can be asked another way. */
export const SAME_SHAPE_RUN = 2;

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** The default seed: the scene, and how often it has been asked about — so it moves on as the learner does. */
export function runSeed(scene: Pick<RunScene, "id">, model: LearnerModel): string {
  return `${scene.id}:${model.scenes[scene.id]?.asked ?? 0}`;
}

/** Marks a «Stimmt das?» asked as three meanings to choose from. No item id holds a `~`. */
const AS_PICK = "~pick";

const AS_WORD = "~word";
const AS_WHICH = "~which";
/** The German first, the line as the answer among other lines of the scene (`backOf`). */
const AS_BACK = "~back";
const followId = (line: number, item: FollowItem, pick = false, word?: string, which = false, back = false) =>
  `follow:${line}:${item.id}${pick ? AS_PICK : which ? AS_WHICH : back ? AS_BACK : word ? `${AS_WORD}~${word}` : ""}`;
const buildId = (line: number) => `build:${line}`;
const speakId = (line: number) => `speak:${line}`;
const REPLAY = "replay";
const replayId = (part: number) => `${REPLAY}:${part}`;
const isReplay = (id: string) => id.startsWith(`${REPLAY}:`);

/** How a question looks: meanings to choose from, or one meaning to judge. */
type Shape = "choice" | "claim";

/** The part a run's step ids are of: its replay says so. */
function partOfIds(ids: readonly string[]): number {
  const replay = ids.find(isReplay);
  return replay ? Number(replay.slice(REPLAY.length + 1)) : 0;
}

function lineOfItem(item: PracticeItem): number {
  return item.source.kind === "situation" && item.source.line !== undefined ? item.source.line : -1;
}

/**
 * The step ids of a run, in order. This is the whole of the planning; the
 * steps themselves are looked up from the ids (`stepOf`), which is what makes
 * a stored run rebuildable.
 */
function chooseSteps(scene: RunScene, learner: LearnerState, seed: string, part: number): string[] {
  const ids: string[] = [];
  const range = scene.parts[part] ?? { from: 0, to: scene.lines.length - 1 };
  const here = (line: number) => line >= range.from && line <= range.to;
  const asked = (line: number) => learner.model.lines[lineKey(scene.id, line)]?.asked ?? 0;

  // Follow: every heard line of the part, in the order it is said.
  const shapes: Shape[] = [];
  const claims = { right: 0, wrong: 0 };
  const wordsAsked = new Set<string>();
  const transferred = new Set<string>();
  for (const line of scene.lines) {
    if (line.direction !== "hear" || !here(line.index)) continue;
    const items = scene.follow.find((f) => f.line === line.index)?.items ?? [];
    // Nothing worth asking: the line leads to the next task (`leadOf`).
    if (items.length === 0) continue;
    const draw = hash(`${seed}:${line.index}`);
    const authored = items.filter((item) => item.kind !== "verify");
    const check = items.find((item) => item.kind === "verify");
    const entry = scene.follow.find((f) => f.line === line.index);
    const pick = check && entry?.pick ? check : undefined;
    const first = asked(line.index) === 0;

    // The ways this line can be asked, best first.
    //
    // 1. Its authored question, the first time the line is met: four written
    //    meanings say the most.
    // 2. THE WORD (`WordAsk`): what the one non-German word of the line means,
    //    in its sentence. This is what a German reader has to learn here.
    // 3. Three meanings, the wrong ones near misses of the right one
    //    (`pickOf`, `near-miss.ts`) — only on a line not read off its German.
    // 4. «Stimmt das?», only when the line has none of the above, and never
    //    on a line read off its German (`FollowEntry.claim`). A true claim is
    //    the German read back: answered without reading the Zurich (reported
    //    2026-11-28). It keeps right and wrong claims level where it is used.
    const choices: string[] = [];
    // TRANSFER (the standard's fourth rule): a word asked on an earlier line
    // of this run is asked again here, in a different line, before anything
    // else — once. Knowing «mir» in «Mir händ …» is one thing; reading it in
    // «Chumm, mir mached Pause» is the knowledge carried to the next
    // sentence. Counted as such at the end (`RunEnding.transfer`).
    //
    // Where a later line of the part has the word in its OTHER sense
    // (`WordAsk.contrast`), the transfer waits for that line: the learner
    // has to read the line, not repeat the last answer. A contrast ask is
    // never the first ask of its word.
    const contrastLater = (word: string) =>
      scene.follow.some((f) => f.line > line.index && here(f.line) && (f.words ?? []).some((w) => w.word === word && w.contrast));
    const again = check
      ? (entry?.words ?? []).find((w) => wordsAsked.has(w.word) && !transferred.has(w.word) && (w.contrast === true || !contrastLater(w.word)))
      : undefined;
    if (authored.length > 0 && first) choices.push(followId(line.index, authored[draw % authored.length]!));
    // Otherwise a word is asked once in a run: three lines with «nöd» are not
    // three questions about «nöd».
    const word = (entry?.words ?? []).find((w) => !wordsAsked.has(w.word) && !w.contrast);
    if (check && word) choices.push(followId(line.index, check, false, word.word));
    // «Which one is the variety?» once the line has been met: the meaning
    // first, then telling it from its look-alikes.
    if (pick) choices.push(followId(line.index, pick, true));
    if (check && entry?.which) choices.push(followId(line.index, check, false, undefined, true));
    // THE OTHER DIRECTION (`backOf`): the German, and which version of the
    // line says it. Always ahead of «Stimmt das?».
    const back = check && entry?.back ? followId(line.index, check, false, undefined, false, true) : undefined;
    if (back) choices.push(back);
    if (authored.length > 0 && !first) choices.push(followId(line.index, authored[draw % authored.length]!));
    const claim = check && entry?.claim !== false ? followId(line.index, check) : undefined;

    // First meeting: the best way. Later: turn through the ways, so the same
    // line is not asked the same way run after run. A transfer goes first.
    if (again) {
      transferred.add(again.word);
      ids.push(followId(line.index, check!, false, again.word));
      shapes.push("choice");
      continue;
    }
    if (choices.length === 0 && !claim) continue;
    const shape: Shape = choices.length > 0 ? "choice" : "claim";
    if (shape === "claim") {
      ids.push(claim!);
      claims[check!.correct ? "right" : "wrong"] += 1;
    } else {
      const chosen = choices[first ? 0 : (asked(line.index) + (draw >>> 1)) % choices.length]!;
      if (word && chosen.endsWith(`${AS_WORD}~${word.word}`)) wordsAsked.add(word.word);
      ids.push(chosen);
    }
    shapes.push(shape);
  }

  // Your turn: the lines of this part least asked so far, in the order they come.
  const least = (lines: readonly number[], most: number) =>
    [...lines].sort((a, b) => asked(a) - asked(b) || a - b).slice(0, most).sort((a, b) => a - b);
  const built = least(scene.build.map(lineOfItem).filter(here), shapes.length < FEW_ASKED ? TURN_BUILD_MORE : TURN_BUILD);
  const sayable = scene.speak.map((task) => Number(task.id.slice(task.id.lastIndexOf(":") + 1))).filter(here);
  // Said aloud: a line just built, where one can be said — the words are fresh.
  const builtSayable = built.filter((line) => sayable.includes(line));
  const spoken = builtSayable.length > 0 ? builtSayable.slice(-TURN_SPEAK) : least(sayable, TURN_SPEAK);
  for (const line of built) ids.push(buildId(line));
  for (const line of spoken) ids.push(speakId(line));

  ids.push(replayId(part));
  return ids;
}

/**
 * What is heard on the way to a step: the heard lines of the part that this
 * run does not ask about, after the task before it. Those after the last
 * question lead to the learner's own turn. Worked out from the step ids, so a
 * stored run rebuilds the same conversation.
 */
function leadOf(scene: RunScene, id: string, all: readonly string[]): LeadLine[] {
  const range = scene.parts[partOfIds(all)] ?? { from: 0, to: scene.lines.length - 1 };
  const lineAt = (other: string) => Number(other.split(":")[1]);
  const asked = all.filter((other) => other.startsWith("follow:"));
  const at = asked.indexOf(id);
  const turn = all.find((other) => !other.startsWith("follow:") && !isReplay(other));
  if (at === -1 && id !== turn) return [];
  const from = at === -1 ? (asked.length > 0 ? lineAt(asked.at(-1)!) + 1 : range.from) : at === 0 ? range.from : lineAt(asked[at - 1]!) + 1;
  const to = at === -1 ? range.to : lineAt(id) - 1;
  return scene.lines
    .slice(from, to + 1)
    .filter((line) => line.direction === "hear")
    .map((line) => ({ line: line.index, said: line.target, speaker: line.speaker, german: line.bridge }));
}

function revealOf(scene: RunScene, line: number, question: FollowItem, learner: Pick<LearnerState, "bridge" | "glossary">): Reveal {
  const german = scene.lines[line]!.bridge;
  const meaning = meaningOf(german, learner.glossary);
  const listen = question.kind !== "verify" ? question.listen : undefined;
  return {
    german,
    ...(meaning.gloss ? { gloss: meaning.gloss } : {}),
    shown: shownMeaning(meaning, learner.bridge ?? DEFAULT_BRIDGE_LEVEL),
    ...(listen ? { listen } : {}),
    ...(scene.lines[line]!.convention ? { convention: scene.lines[line]!.convention } : {}),
  };
}

/** One step from its id, or undefined when the scene no longer has what the id names. */
function stepOf(
  scene: RunScene,
  id: string,
  learner: Pick<LearnerState, "bridge" | "glossary">,
  all: readonly string[] = [],
): RunStep | undefined {
  if (isReplay(id)) {
    const part = Number(id.slice(REPLAY.length + 1));
    const range = scene.parts[part];
    if (!range || id !== replayId(part)) return undefined;
    const met = new Set(all.filter((other) => !isReplay(other)).flatMap((other) => [Number(other.split(":")[1]), ...leadOf(scene, other, all).map((lead) => lead.line)]));
    return {
      kind: "replay",
      id,
      part,
      lines: scene.lines.slice(range.from, range.to + 1).map((line) => ({
        index: line.index,
        target: line.target,
        speaker: line.speaker,
        beat: line.beat,
        met: met.has(line.index),
      })),
    };
  }
  const [kind, at, ...rest] = id.split(":");
  const line = scene.lines[Number(at)];
  if (!line || String(line.index) !== at) return undefined;

  if (kind === "follow") {
    if (line.direction !== "hear") return undefined;
    const named = rest.join(":");
    const asPick = named.endsWith(AS_PICK);
    const wordAt = named.lastIndexOf(`${AS_WORD}~`);
    const asWord = wordAt !== -1;
    const wordNamed = asWord ? named.slice(wordAt + AS_WORD.length + 1) : "";
    const asWhich = named.endsWith(AS_WHICH);
    const asBack = named.endsWith(AS_BACK);
    const itemId = asPick ? named.slice(0, -AS_PICK.length) : asWhich ? named.slice(0, -AS_WHICH.length) : asBack ? named.slice(0, -AS_BACK.length) : asWord ? named.slice(0, wordAt) : named;
    const items = scene.follow.find((f) => f.line === line.index)?.items ?? [];
    const question = items.find((item) => item.id === itemId);
    if (question === undefined) return undefined;
    const pick = asPick && question.kind === "verify" ? (scene.follow.find((f) => f.line === line.index)?.pick ?? null) : null;
    if (asPick && !pick) return undefined;
    const word =
      asWord && question.kind === "verify"
        ? scene.follow.find((f) => f.line === line.index)?.words?.find((w) => w.word === wordNamed)
        : undefined;
    if (asWord && !word) return undefined;
    // The same word asked on an earlier line of this run: a transfer.
    const before = all.slice(0, Math.max(0, all.indexOf(id)));
    const transfer = asWord && before.some((other) => other.endsWith(`${AS_WORD}~${wordNamed}`));
    const which =
      (asWhich || asBack) && question.kind === "verify" ? scene.follow.find((f) => f.line === line.index)?.[asBack ? "back" : "which"] : undefined;
    if ((asWhich || asBack) && !which) return undefined;
    return {
      kind: "follow",
      id,
      line: line.index,
      beat: line.beat,
      lead: leadOf(scene, id, all),
      said: line.target,
      speaker: line.speaker,
      ...(line.register ? { register: line.register } : {}),
      question,
      ...(pick ? { pick } : {}),
      ...(word ? { word } : {}),
      ...(transfer ? { transfer: true as const } : {}),
      ...(which ? { which } : {}),
      // After a word question the reveal names the word and its meaning.
      reveal: { ...revealOf(scene, line.index, question, learner), ...(word ? { listen: { word: word.word, means: word.means } } : {}) },
    };
  }
  if (kind === "build" && rest.length === 0) {
    const item = scene.build.find((b) => lineOfItem(b) === line.index);
    if (!item) return undefined;
    const write = scene.write.find((w) => lineOfItem(w) === line.index);
    const heard = line.answers !== undefined ? scene.lines[line.answers] : undefined;
    return {
      kind: "build",
      id,
      line: line.index,
      beat: line.beat,
      lead: leadOf(scene, id, all),
      item,
      ...(write ? { write } : {}),
      ...(heard ? { after: { line: heard.index, said: heard.target } } : {}),
      ...(line.convention ? { convention: line.convention } : {}),
    };
  }
  if (kind === "speak" && rest.length === 0) {
    const task = scene.speak.find((t) => t.id === `${scene.id}:${line.index}`);
    return task ? { kind: "speak", id, line: line.index, lead: leadOf(scene, id, all), task, scene: scene.id } : undefined;
  }
  return undefined;
}

function secondsOf(steps: readonly RunStep[]): number {
  let total = 0;
  for (const step of steps) {
    if (step.kind !== "replay") total += step.lead.length * STEP_SECONDS.read;
    if (step.kind === "follow") total += STEP_SECONDS.follow;
    else if (step.kind === "build") total += STEP_SECONDS.build;
    else if (step.kind === "speak") total += STEP_SECONDS.speak;
    else total += step.lines.length * STEP_SECONDS.replayLine;
  }
  return total;
}

function planOf(scene: RunScene, seed: string, steps: RunStep[]): RunPlan {
  const follow = steps.filter((s): s is FollowStep => s.kind === "follow");
  const lead = steps.flatMap((s) => (s.kind === "replay" ? [] : s.lead.map((l) => l.line)));
  // A line left out because it is known today could be asked: it is no
  // shortfall. Nor is one a German reader reads off its German (`plain`, the
  // standard's first rule): it is not asked on purpose.
  const readOnly = lead.filter((line) => scene.readOnly.some((r) => r.line === line && r.why === "weak"));
  const builds = steps.filter((s) => s.kind === "build").length;
  const speaks = steps.filter((s) => s.kind === "speak").length;
  const hear = scene.lines.filter((line) => line.direction === "hear").length;
  const part = partOfIds(steps.map((s) => s.id));
  return {
    scene: scene.id,
    seed,
    part,
    brief: {
      scene: scene.id,
      part,
      parts: scene.parts.length,
      follow: follow.length + lead.length,
      lines: scene.lines.length,
      hear,
      say: scene.lines.length - hear,
      askable: follow.length + lead.filter((line) => !scene.readOnly.some((r) => r.line === line)).length,
      minutes: Math.max(1, Math.round(secondsOf(steps) / 60)),
      review: scene.review,
    },
    steps,
    shortfall: [
      ...(readOnly.length > 0 ? [{ kind: "read-only" as const, lines: readOnly }] : []),
      ...(builds < TURN_BUILD ? [{ kind: "build" as const, have: builds, want: TURN_BUILD }] : []),
      ...(speaks < TURN_SPEAK ? [{ kind: "speak" as const, have: speaks, want: TURN_SPEAK }] : []),
    ],
  };
}

/**
 * The guided run of one part of a situation for this learner. The same inputs
 * give the same run.
 *
 * WHICH PART is read from the ledger (`partToRun`): the first one still ahead
 * of the learner, and once all have been gone through, the one with the most
 * to hear again. `learner.part` names one outright — the ending's «weiter mit
 * Teil 2» does, and so does the opener, which shows a first-time reader part 1.
 */
export function planRun(scene: RunScene, learner: LearnerState): RunPlan {
  const seed = learner.seed ?? runSeed(scene, learner.model);
  const last = Math.max(0, scene.parts.length - 1);
  const part = Math.min(last, Math.max(0, learner.part ?? partToRun(outlineOf(scene), learner, learner.now)));
  const ids = chooseSteps(scene, learner, seed, part);
  const steps = ids.map((id) => stepOf(scene, id, learner, ids)!);
  const plan = planOf(scene, seed, steps);
  return learner.knownToday ? withoutKnown(plan, scene, learner) : plan;
}

/**
 * STEP SELECTION AFTER THE PLAN: what was answered right today is not asked
 * again today (`today.ts`). The owner, 2026-12-03, practised and then opened
 * the Apéro, and met «Chumm guet hei!» and «Nehmen Sie sich ein Glas.» again.
 *
 * - A heard line answered right today, and not wrong, is no question again:
 *   it stands in the conversation before the next task (`leadOf`), so the
 *   scene the learner walks through is whole. A review whose day has come
 *   (`urgency`) is asked as planned.
 * - A line to build that is known today gives its turn to another line of the
 *   same part that is not, where there is one.
 *
 * Kept apart from `chooseSteps`, which decides the questions' FORMS: this
 * only decides which steps ask.
 */
export function withoutKnown(plan: RunPlan, scene: RunScene, learner: LearnerState): RunPlan {
  const known = learner.knownToday;
  if (!known || known.size === 0) return plan;
  const due = (item: PracticeItem) => urgency(learner.memory, item.id, learner.now) === 0;
  const isKnown = (item: PracticeItem) => known.has(subjectOf(item)) && !due(item);
  const range = scene.parts[plan.part] ?? { from: 0, to: scene.lines.length - 1 };
  const built = new Set(plan.steps.filter((s) => s.kind === "build").map((s) => s.line));
  const spare = scene.build
    .filter((item) => {
      const line = lineOfItem(item);
      return line >= range.from && line <= range.to && !built.has(line) && !isKnown(item);
    })
    .map(lineOfItem);
  const ids = plan.steps.flatMap((step) => {
    if (step.kind === "follow" && isKnown(step.question)) return [];
    if (step.kind === "build" && isKnown(step.item)) {
      const other = spare.shift();
      return [other === undefined ? step.id : buildId(other)];
    }
    return [step.id];
  });
  if (ids.length === plan.steps.length && ids.every((id, i) => id === plan.steps[i]!.id)) return plan;
  // Built lines stay in the order they are said.
  const builds = ids.filter((id) => id.startsWith("build:")).sort((a, b) => Number(a.slice(6)) - Number(b.slice(6)));
  const ordered = ids.map((id) => (id.startsWith("build:") ? builds.shift()! : id));
  const steps = ordered.map((id) => stepOf(scene, id, learner, ordered)!);
  return planOf(scene, plan.seed, steps);
}

/** Whether a run offers everything a run can: every heard line of the part asked, two lines built, one said. */
export function fullRun(plan: RunPlan): boolean {
  return plan.shortfall.length === 0;
}

/**
 * The practice item a step asks, for `recordAnswer` — or null for a step that
 * asks nothing the ledger keeps: a line said aloud (the
 * speaking screen keeps its own takes) and the replay.
 */
export function ledgerItem(step: RunStep): PracticeItem | null {
  if (step.kind === "follow") return step.question;
  if (step.kind === "build") return step.item;
  return null;
}

/**
 * How a step ended. `done` is for the steps with nothing to get right — a line
 * said, the replay watched. Nothing here marks pronunciation.
 */
export type RunOutcome = "right" | "wrong" | "skipped" | "done";

export const RUN_OUTCOMES: readonly RunOutcome[] = ["right", "wrong", "skipped", "done"];

/** The outcomes a step can have: a question is right, wrong or skipped; the rest are done or skipped. */
export function outcomesFor(step: RunStep): readonly RunOutcome[] {
  return ledgerItem(step) ? ["right", "wrong", "skipped"] : ["done", "skipped"];
}

/**
 * A run in progress, as the browser keeps it: which steps, how far, what was
 * answered. The answers themselves are in the learner model; this is only the
 * place in the run, so that closing the screen does not lose it.
 */
export type StoredRun = {
  scene: string;
  seed: string;
  /** The step ids, in order. The run is rebuilt from these. */
  steps: string[];
  /** The index of the step the learner is on; `steps.length` when the run is over. */
  at: number;
  answers: { step: string; outcome: RunOutcome }[];
  startedAt: string;
  savedAt: string;
};

/** A run left unfinished is offered again for this long — the sitting's own rule (`resume.ts`). */
export const RUN_RESUME_WITHIN_MS = 12 * 60 * 60 * 1000;

/** Far above any real scene; a guard against a crafted record. */
const MAX_STEPS = 200;

export function beginRun(plan: RunPlan, now: Date): StoredRun {
  const at = now.toISOString();
  return { scene: plan.scene, seed: plan.seed, steps: plan.steps.map((s) => s.id), at: 0, answers: [], startedAt: at, savedAt: at };
}

/** The current step answered, and the run moved on by one. A finished run is returned as it is. */
export function answerRun(run: StoredRun, outcome: RunOutcome, now: Date): StoredRun {
  const step = run.steps[run.at];
  if (step === undefined) return run;
  return { ...run, at: run.at + 1, answers: [...run.answers, { step, outcome }], savedAt: now.toISOString() };
}

export function runOver(run: Pick<StoredRun, "at" | "steps">): boolean {
  return run.at >= run.steps.length;
}

export function decodeRun(raw: string): StoredRun | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { scene, seed, steps, at, answers, startedAt, savedAt } = value as Record<string, unknown>;
  const iso = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));
  if (typeof scene !== "string" || !scene || typeof seed !== "string" || !iso(startedAt) || !iso(savedAt)) return null;
  if (!Array.isArray(steps) || steps.length === 0 || steps.length > MAX_STEPS) return null;
  if (!steps.every((id): id is string => typeof id === "string" && id.length > 0)) return null;
  if (new Set(steps).size !== steps.length) return null;
  if (typeof at !== "number" || !Number.isInteger(at) || at < 0 || at > steps.length) return null;
  if (!Array.isArray(answers) || answers.length !== at) return null;
  const clean: StoredRun["answers"] = [];
  for (const [i, answer] of answers.entries()) {
    if (!answer || typeof answer !== "object") return null;
    const { step, outcome } = answer as Record<string, unknown>;
    if (step !== steps[i] || !(RUN_OUTCOMES as readonly unknown[]).includes(outcome)) return null;
    clean.push({ step, outcome: outcome as RunOutcome });
  }
  return { scene, seed, steps, at, answers: clean, startedAt, savedAt };
}

/**
 * The plan a stored run was on, rebuilt from its step ids.
 *
 * Null when the record is of another scene, or names a step the scene no
 * longer has (a question that was removed since) — then there is no honest
 * way to continue it and the caller plans a new run.
 */
export function planOfRun(scene: RunScene, run: StoredRun, learner: Pick<LearnerState, "bridge" | "glossary"> = {}): RunPlan | null {
  if (run.scene !== scene.id) return null;
  const steps: RunStep[] = [];
  for (const id of run.steps) {
    const step = stepOf(scene, id, learner, run.steps);
    if (!step) return null;
    steps.push(step);
  }
  return planOf(scene, run.seed, steps);
}

/**
 * A run to pick up again: the same plan, at the step it was left on.
 *
 * Null when there is nothing to resume — no record, another scene, a finished
 * run, one left more than twelve hours ago, or one that cannot be rebuilt.
 */
export function resumeRun(
  scene: RunScene,
  stored: StoredRun | null,
  learner: Pick<LearnerState, "bridge" | "glossary" | "now">,
): { plan: RunPlan; run: StoredRun } | null {
  if (!stored || stored.scene !== scene.id || runOver(stored)) return null;
  if (learner.now.getTime() - Date.parse(stored.savedAt) > RUN_RESUME_WITHIN_MS) return null;
  const plan = planOfRun(scene, stored, learner);
  return plan ? { plan, run: stored } : null;
}

/**
 * Why a run left half way was not resumed (L05), or null when there was none
 * of this situation to resume or it was: `stale` past `RUN_RESUME_WITHIN_MS`,
 * `changed` when its steps can no longer be rebuilt (the situation changed).
 */
export function runMiss(
  scene: RunScene,
  stored: StoredRun | null,
  learner: Pick<LearnerState, "bridge" | "glossary" | "now">,
): "stale" | "changed" | null {
  if (!stored || stored.scene !== scene.id || runOver(stored) || stored.at === 0) return null;
  if (learner.now.getTime() - Date.parse(stored.savedAt) > RUN_RESUME_WITHIN_MS) return "stale";
  return planOfRun(scene, stored, learner) ? null : "changed";
}

/** The run to show: the one left unfinished, or a new one — and, for a new one, why the old one was not picked up. */
export function openRun(
  scene: RunScene,
  stored: StoredRun | null,
  learner: LearnerState,
): { plan: RunPlan; run: StoredRun; resumed: boolean; fresh: "stale" | "changed" | null } {
  const back = resumeRun(scene, stored, learner);
  if (back) return { ...back, resumed: true, fresh: null };
  const plan = planRun(scene, learner);
  return { plan, run: beginRun(plan, learner.now), resumed: false, fresh: runMiss(scene, stored, learner) };
}

const DAY_MS = 86_400_000;

/** What the last screen of a run says. */
export type RunEnding = {
  scene: string;
  /** Which part this run was, counted from 0, and how many the situation has. */
  part: number;
  parts: number;
  /**
   * The part of THIS situation to go on with, counted from 0; null when none
   * is still ahead. When set it is the one next step, before any other
   * situation: a situation begun is finished first.
   */
  nextPart: number | null;
  /** x of «x von y gefolgt», for THIS run: heard lines whose question was answered right. */
  followed: number;
  /** y: heard lines this run asked about. Lines only read are not counted either way. */
  of: number;
  /** The lines missed or skipped, in order, with their German: worth another look. */
  revisit: { line: number; said: string; german: string }[];
  /** Lines built from their words: how many came out right, of how many. */
  built: { right: number; of: number };
  /**
   * Words asked again on a later line of the run (transfer): how many of
   * those were answered right. Zero of zero when the part had none.
   */
  transfer: { right: number; of: number };
  /** Lines said aloud. A count, never a mark. */
  spoken: number;
  /** The situation as a whole after this run, from the learner model. */
  progress: SituationProgress;
  /** The one situation to go to next, with its reason; null when there is none left. */
  next: NextSituation | null;
  /** When the first of these lines comes due again; null when nothing was recorded. */
  comeBack: { at: number; days: number } | null;
};

/**
 * The ending of a run.
 *
 * `after` is the learner's state once the run's answers are recorded: the
 * scene's progress, the next situation, and the memory that now holds the due
 * dates. The run only reports them — it decides nothing about the learner.
 */
export function endRun(
  plan: RunPlan,
  run: Pick<StoredRun, "answers">,
  after: { progress: SituationProgress; next: NextSituation | null; nextPart: number | null; memory: Memory; now: Date },
): RunEnding {
  const outcome = new Map(run.answers.map((a) => [a.step, a.outcome]));
  const asked = plan.steps.filter((s): s is FollowStep => s.kind === "follow");
  const builds = plan.steps.filter((s): s is BuildStep => s.kind === "build");
  const at = after.now.getTime();

  let soonest: number | null = null;
  for (const step of plan.steps) {
    const item = ledgerItem(step);
    const due = item && outcome.has(step.id) ? after.memory[item.id]?.due : undefined;
    if (due !== undefined && due > at && (soonest === null || due < soonest)) soonest = due;
  }

  return {
    scene: plan.scene,
    part: plan.part,
    parts: plan.brief.parts,
    nextPart: after.nextPart,
    followed: asked.filter((s) => outcome.get(s.id) === "right").length,
    of: asked.length,
    revisit: asked
      .filter((s) => outcome.has(s.id) && outcome.get(s.id) !== "right")
      .map((s) => ({ line: s.line, said: s.said, german: s.reveal.german })),
    built: { right: builds.filter((s) => outcome.get(s.id) === "right").length, of: builds.length },
    transfer: { right: asked.filter((s) => s.transfer && outcome.get(s.id) === "right").length, of: asked.filter((s) => s.transfer).length },
    spoken: plan.steps.filter((s) => s.kind === "speak" && outcome.get(s.id) === "done").length,
    progress: after.progress,
    next: after.next,
    comeBack: soonest === null ? null : { at: soonest, days: Math.max(1, Math.round((soonest - at) / DAY_MS)) },
  };
}
