import type { DisplayScene } from "../../situations/display.ts";
import type { Beat, SceneReviewState } from "../../situations/lines.ts";
import type { Direction, Reason, Register, Role } from "../../situations/pack.ts";
import { givesItselfAway, weakVerify } from "../practice/kinds/build.ts";
import { DISPLAY } from "../../variety/display.ts";
import { saysWord } from "../../text/words.ts";
import { VARIETY } from "../../variety/active.ts";
import { lookalikePair, writtenWords, type Lookalike } from "../../variety/lookalike.ts";
import { SITUATIONS } from "../../situations/active.ts";
import { nearMisses } from "./near-miss.ts";
import { lookAlike } from "../../text/look-alike.ts";
import type { BuildItem, PracticeItem, QuestionItem, TranslateItem, VerifyItem } from "../practice/types.ts";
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
/** `weak`: the pack has no question worth asking. `known`: answered right today (`withKnownRead`). */
export type ReadOnlyReason = "weak" | "known";

/**
 * One PART of a situation: a run of its lines, both ends included, and what
 * ONE sitting goes through.
 *
 * A situation is twenty lines or more, and a run through all of them came out
 * at twenty-two steps — a lesson, not the five minutes the opener promised.
 * So a run takes a part, and the next run takes the next (`partToRun`).
 */
export type Part = { from: number; to: number };

/** About how many heard lines one part holds. */
export const PART_HEARD = 8;

/** Up to this many heard lines, two stretches of a scene are still one sitting. */
const PART_HEARD_MOST = PART_HEARD + 2;

/**
 * The parts of a scene, in order, together covering every line.
 *
 * A BEAT WHERE THE SCENE HAS ONE: the pack says where a stretch of the moment
 * ends (`beatsOf`), and that is a better cut than any count. Two beats that
 * are small enough together stay one part — the morning care is eight heard
 * lines over two beats, and four lines is not a sitting.
 *
 * OTHERWISE BY COUNT, in pack order: about eight heard lines each, evenly, so
 * seventeen are nine and eight, never eight, eight and one. A cut falls just
 * before a heard line, so the learner's reply stays with what it replies to.
 */
export function partsOf(lines: readonly Pick<RunLine, "index" | "direction">[], beats: readonly Beat[]): Part[] {
  if (lines.length === 0) return [];
  const heardIn = (from: number, to: number) => lines.filter((l) => l.direction === "hear" && l.index >= from && l.index <= to);

  const stretches: Part[] = [];
  for (const beat of beats.length > 0 ? beats : [{ from: 0, to: lines.length - 1 }]) {
    const last = stretches.at(-1);
    const here = heardIn(beat.from, beat.to).length;
    const before = last ? heardIn(last.from, last.to).length : 0;
    if (last && (here === 0 || before === 0 || before + here <= PART_HEARD_MOST)) last.to = beat.to;
    else stretches.push({ from: beat.from, to: beat.to });
  }

  return stretches.flatMap((stretch) => {
    const heard = heardIn(stretch.from, stretch.to);
    const count = Math.max(1, Math.round(heard.length / PART_HEARD));
    if (count === 1) return [stretch];
    const each = Math.ceil(heard.length / count);
    const starts = [stretch.from, ...Array.from({ length: count - 1 }, (_, i) => heard[(i + 1) * each]!.index)];
    return starts.map((from, i) => ({ from, to: (starts[i + 1] ?? stretch.to + 1) - 1 }));
  });
}

/** Which part a line is in, counted from 0. */
export function partOf(parts: readonly Part[], line: number): number {
  const at = parts.findIndex((part) => line >= part.from && line <= part.to);
  return at === -1 ? 0 : at;
}

/**
 * The same question as a «Stimmt das?», asked the other way round: three
 * German meanings, one of them the line's.
 *
 * WHY. Most heard lines have one question in the engine, and it is a
 * «Stimmt das?». Seventeen of those in a row is one gesture repeated; this is
 * a second way to ask what the line means, from what the engine already has.
 * The wrong meanings are other heard lines of the SAME scene and of the same
 * shape (`givesItselfAway`) — the rule the «Stimmt das?» itself is built by —
 * and where the item already offers a wrong meaning, that one is among them.
 * NOTHING IS WRITTEN: every option is a sentence of the pack.
 *
 * ONE LEDGER STILL. The answer is recorded against the same item
 * (`verify:<scene>:<line>`): it is the same knowledge, whether this line
 * means that.
 *
 * Deterministic in the item alone, so a stored run rebuilds the same options.
 * Null when the scene has fewer than two meanings to set beside the right one.
 */
export type Pick3 = { options: string[]; answer: number };

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

export function pickOf(lines: readonly RunLine[], item: VerifyItem): Pick3 | null {
  const truth = item.truth;
  // First the meanings that are ALMOST right (`near-miss.ts`): the line with
  // its negation out or its day moved tests the word the meaning turns on.
  // Then the item's own wrong meaning, then other lines of the scene.
  const wrong: string[] = nearMisses(truth, item.id, DISPLAY.bridgeTag, 2, item.said).filter((made) => !lines.some((l) => l.bridge.trim() === made.trim()));
  if (!item.correct && wrong.length < 2 && !wrong.includes(item.meaning)) wrong.push(item.meaning);
  const others = lines
    .filter((l) => l.direction === "hear" && l.bridge.trim() !== truth.trim() && !givesItselfAway(truth, l.bridge))
    .map((l) => l.bridge)
    // The lines the heard one looks most like first: an unrelated meaning is
    // rejected on sight, a look-alike one has to be read (`lookAlike`).
    .sort((a, b) => lookAlike(item.said, b) - lookAlike(item.said, a) || hash(`${item.id}:${a}`) - hash(`${item.id}:${b}`));
  for (const other of others) if (wrong.length < 2 && !wrong.includes(other)) wrong.push(other);
  if (wrong.length < 2) return null;
  const options = [truth, ...wrong].sort((a, b) => hash(`${a}:${item.id}`) - hash(`${b}:${item.id}`));
  return { options, answer: options.indexOf(truth) };
}

/**
 * The word of a line that a German reader does not get for free, asked in
 * its sentence: «Was heisst "nöd" da?» with four meanings.
 *
 * WHY. A heard line was asked as a whole («Was isch gmeint?», «Stimmt das?»),
 * and most lines are read off their German cognates: the question was
 * answered without the one word that is not German. The pack already has a
 * meaning question for each of its words (`meaning:<word>`, four meanings of
 * the same word class); this puts it where the word is met. Seen on the
 * owner's phone on 2026-11-28 and called useless, which it was.
 *
 * WHICH WORD. The one least like its German (`alike`): «gäll» before «nöd»,
 * and never one that is read off its cognate («scho» = «schon», `COGNATE`).
 * A run asks each word once (`chooseSteps`). Deterministic.
 *
 * ONE LEDGER STILL: like `pickOf`, the answer is recorded against the line's
 * own question. It is asked a different way, not a different thing.
 */
export type WordAsk = { word: string; options: string[]; answer: number; optionsIn: "bridge" | "target" | "plain" | "reader"; means: string };

/** How alike two words are, 0 to 1: «scho» and «schon» are nearly one word, «gäll» and «nicht wahr» are not. */
function alike(a: string, b: string): number {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  const row = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    let before = row[0]!;
    row[0] = i;
    for (let j = 1; j <= y.length; j++) {
      const keep = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, before + (x[i - 1] === y[j - 1] ? 0 : 1));
      before = keep;
    }
  }
  return 1 - row[y.length]! / Math.max(x.length, y.length, 1);
}

/** A word this like its German is read off, not learnt: «scho» = «schon» is not worth a question. */
export const COGNATE = 0.7;

/** At most this many words to ask about per line: the run takes the first it has not asked yet. */
export const WORDS_PER_LINE = 3;

/**
 * The words of a line worth asking about, the least German-looking first:
 * «gäll» before «nöd» before nothing at all for «scho».
 */
/**
 * Whether the line's German shows the meaning a homograph is taught with: one
 * of the pack's cues for it, as a whole word (or, for a cue with a comma, as
 * written).
 */
function shows(bridge: string, cues: readonly string[]): boolean {
  const german = ` ${bridge.toLowerCase()} `;
  return cues.some((cue) => (cue.includes(",") ? german.includes(cue) : new RegExp(`(?<![\\p{L}])${cue}(?![\\p{L}])`, "u").test(german)));
}

function wordAsksOf(line: RunLine, words: readonly QuestionItem[]): WordAsk[] {
  const out: (WordAsk & { like: number })[] = [];
  const homographs = VARIETY.homographs ?? {};
  for (const item of words) {
    if (item.source.kind !== "word" || !saysWord(line.target, item.source.word)) continue;
    const means = item.options[item.answer];
    if (means === undefined) continue;
    // A word spelled like another is asked only where the line's German shows
    // the meaning taught (`VarietyPack.homographs`): «Si hät…» is "sie hat",
    // not "sein".
    const cues = homographs[item.source.word.toLowerCase()];
    if (cues && !shows(line.bridge, cues)) continue;
    const like = alike(item.source.word, means);
    if (like >= COGNATE) continue;
    out.push({ word: item.source.word, options: [...item.options], answer: item.answer, optionsIn: item.optionsIn as WordAsk["optionsIn"], means, like });
  }
  return out
    .sort((a, b) => a.like - b.like || a.word.localeCompare(b.word))
    .slice(0, WORDS_PER_LINE)
    .map((ask): WordAsk => ({ word: ask.word, options: ask.options, answer: ask.answer, optionsIn: ask.optionsIn, means: ask.means }));
}

/**
 * «Which one is the variety?»: the line among its look-alikes
 * (`variety/lookalike.ts`). The German is the question; the three options
 * are the real line, the line with a word of the written standard, and the
 * line with a form from elsewhere. The answer is recorded against the line's
 * own question, as `pickOf` and `WordAsk` are.
 */
export type Which = {
  options: string[];
  answer: number;
  /**
   * `lookalike` (the default): the line among versions of ITSELF with one
   * word off. `back`: the line among other lines of the scene — «how do you
   * say this?», the German first and the variety as the answer (`backOf`).
   */
  ask?: "back";
  /**
   * Why each wrong option is wrong, shown once an answer is given: the word
   * that is not the variety's, the word that is, and where the pack places
   * the wrong one. This is the explanation, and it is the pack's own rule.
   */
  notes: { wrong: string; right: string; kind: "standard" | "dialect" | "article"; origin?: string; noun?: string }[];
};

/**
 * Every word the course writes in the variety: the situations' lines and the
 * vocabulary with its forms and examples. A standard word in here is one the
 * course itself puts in a Zurich line, so it is never a certainly-wrong one
 * (`LookalikeContext`).
 */
let written: Set<string> | undefined;
export function courseWritten(): ReadonlySet<string> {
  written ??= writtenWords([
    ...SITUATIONS.flatMap((pack) => pack.situations.flatMap((scene) => scene.phrases.map((phrase) => phrase.target))),
    ...(VARIETY.vocabulary ?? []).flatMap((entry) => [entry.target, ...(entry.forms ?? []).map((f) => f.target), ...(entry.example ? [entry.example.target] : [])]),
  ]);
  return written;
}

function notesOf(pair: readonly Lookalike[]): Which["notes"] {
  return pair.map((made) => ({ wrong: made.to, right: made.from, kind: made.kind, ...(made.origin ? { origin: made.origin } : {}), ...(made.noun ? { noun: made.noun } : {}) }));
}

function whichOf(line: RunLine, key: string): Which | undefined {
  const pair = lookalikePair(line.target, VARIETY, key, { written: courseWritten() });
  if (!pair) return undefined;
  const options = [line.target, pair[0].line, pair[1].line].sort((a, b) => hash(`${a}:${key}`) - hash(`${b}:${key}`));
  return { options, answer: options.indexOf(line.target), notes: notesOf(pair) };
}

/**
 * THE OTHER DIRECTION: the German is the question, and the answer is the
 * line of the scene that says it, among two other lines of the same scene.
 *
 * WHY. Every question about a heard line went variety → German: read the
 * line, choose or judge its meaning. Asked for on 2026-11-28 by somebody
 * doing the runs: "maybe sometimes the opposite path is more conducive to
 * remembering". Going from the meaning to the form is retrieval of the form,
 * which reading it never asks for. It also replaces most «Stimmt das?»,
 * whose false claim is another line's German and is seen through at once.
 *
 * Nothing is made up: all three options are lines of this scene as the pack
 * writes them. Two lines with the same German cannot both be offered, and a
 * scene with fewer than three different heard lines has no such question.
 */
function backOf(line: RunLine, lines: readonly RunLine[], key: string): Which | undefined {
  // The line among two of its look-alikes, where it has them: only knowing
  // the Zurich words tells them apart. Drawn on another key than «which one»,
  // so the two ways of asking do not offer the same pair.
  const pair = lookalikePair(line.target, VARIETY, `back:${key}`, { written: courseWritten() });
  if (pair) {
    const options = [line.target, pair[0].line, pair[1].line].sort((a, b) => hash(`${a}:${key}`) - hash(`${b}:${key}`));
    return { options, answer: options.indexOf(line.target), notes: notesOf(pair), ask: "back" };
  }
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const others = lines
    .filter((l) => l.direction === "hear" && l.index !== line.index && !same(l.bridge, line.bridge) && !same(l.target, line.target))
    .filter((l, i, all) => all.findIndex((x) => same(x.target, l.target)) === i)
    .sort((a, b) => lookAlike(line.bridge, b.target) - lookAlike(line.bridge, a.target) || hash(`${key}:${a.index}`) - hash(`${key}:${b.index}`))
    .slice(0, 2);
  if (others.length < 2) return undefined;
  const options = [line.target, ...others.map((l) => l.target)].sort((a, b) => hash(`${a}:${key}`) - hash(`${b}:${key}`));
  return { options, answer: options.indexOf(line.target), notes: [], ask: "back" };
}

export type RunScene = {
  id: string;
  domain: string;
  reasons: readonly Reason[];
  lines: readonly RunLine[];
  beats: readonly Beat[];
  /** What one sitting goes through, in order (`partsOf`). */
  parts: readonly Part[];
  review: SceneReviewState;
  /**
   * Per heard line that can be asked about: its questions, authored ones
   * first, and the one word of the line worth asking about (`WordAsk`).
   */
  follow: readonly { line: number; items: readonly FollowItem[]; words?: readonly WordAsk[]; which?: Which; back?: Which }[];
  /** The heard lines with no question worth asking. */
  readOnly: readonly { line: number; why: ReadOnlyReason }[];
  /** One tap-to-build per `say` line of three to nine words. */
  build: readonly BuildItem[];
  /**
   * The same `say` lines as something to WRITE (`translate:scene:…`): the
   * harder way to take the same turn, for a learner who chooses it.
   */
  write: readonly TranslateItem[];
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

  // The pack's own meaning question for each word (`meaning:<word>`).
  // Only those asked from the variety: a word asked from German (a cognate) has Zurich options.
  const wordQuestions = items.filter((item): item is QuestionItem => item.kind === "meaning" && item.optionsIn === "bridge" && item.source.kind === "word");
  const follow: { line: number; items: FollowItem[]; words?: readonly WordAsk[]; which?: Which; back?: Which }[] = [];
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
    const words = checks.length > 0 ? wordAsksOf(line, wordQuestions) : [];
    const which = checks.length > 0 ? whichOf(line, `${scene.id}:${line.index}`) : undefined;
    const back = checks.length > 0 ? backOf(line, lines, `${scene.id}:${line.index}`) : undefined;
    if (questions.length > 0) follow.push({ line: line.index, items: questions, ...(words.length > 0 ? { words } : {}), ...(which ? { which } : {}), ...(back ? { back } : {}) });
    else readOnly.push({ line: line.index, why: "weak" });
  }

  return {
    id: scene.id,
    domain: scene.domain,
    reasons: scene.reasons,
    lines,
    beats: scene.beats,
    parts: partsOf(lines, scene.beats),
    review: scene.review,
    follow,
    readOnly,
    build: own.filter((item): item is BuildItem => item.kind === "build"),
    write: own.filter((item): item is TranslateItem => item.kind === "translate" && item.id.startsWith("translate:scene:")),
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
  /** The parts a run goes through one at a time (`partsOf`). */
  parts: readonly Part[];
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
    parts: scene.parts,
  };
}
