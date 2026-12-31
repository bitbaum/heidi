import { levelOfItems } from "../practice/levels.ts";
import type { Level } from "../vocabulary/distance.ts";
import type { DisplayScene } from "../../situations/display.ts";
import type { Beat, SceneReviewState } from "../../situations/lines.ts";
import type { Direction, Reason, Register, Role } from "../../situations/pack.ts";
import { weakVerify } from "../practice/kinds/build.ts";
import { listeningHeld } from "../check/held.ts";
import { missSets } from "./near-miss.ts";
import { saysWord } from "../../text/words.ts";
import { packInScope, scopedMemo, situationsInScope } from "../../variety/scope.ts";
import { bridgeGrammar } from "../../variety/pack.ts";

/** The bridge grammar of the pack in scope (`variety/scope.ts`): the build's own course unless a course's data is being built. */
const grammar = () => bridgeGrammar(packInScope());
import { lookalikeSets, writtenWords, type Lookalike } from "../../variety/lookalike.ts";
import { BALANCE_AIM, BALANCE_FLOOR, balance, failures, otherLines, provesMeaning, ruleOf, scoredOf, solversFor, transparent, type Choice, type CourseLine, type LookalikeNote } from "../questions/standard.ts";
import { standardInScope } from "../questions/bank.ts";
import type { BuildItem, LessonId, PracticeItem, QuestionItem, TranslateItem, VerifyItem } from "../practice/types.ts";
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
  /** What the line does beyond its words: an id into `lib/situations/conventions.ts`. */
  convention?: string;
  reviewed: boolean;
};

/**
 * Why a heard line has no question. It is then said on the way to the next
 * task (`LeadLine`, `run.ts`), never a screen of its own.
 *
 * `weak` — its only question is a «Stimmt das?» whose wrong meaning gives
 * itself away (`weakVerify`). Asking it would be a tap, not a check, so the
 * line is read and nothing is claimed about it.
 */
/** `weak`: the pack has no question worth asking. `plain`: read off the reader's own language, so asking tests nothing. */
export type ReadOnlyReason = "weak" | "plain";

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
 * Two or three options: the meaning and one or two near misses. Null when
 * there is no near miss that turns on an opaque part of the line.
 */
export type Pick3 = {
  options: string[];
  answer: number;
  /** Written in the reader's own language, the right one too (`run-language.ts`): printed as they stand. */
  own?: true;
};

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

export function pickOf(lines: readonly RunLine[], item: VerifyItem): Pick3 | null {
  const truth = item.truth;
  // THE STANDARD (`questions/standard.ts`). A line read off its German is
  // not asked for its meaning: «Chasch mer schnäll hälfe?» beside «Kannst du
  // mir kurz helfen?» tests nothing (owner's phone, 2026-12-03).
  if (transparent(item.said, truth, standardInScope().lens)) return null;
  // Only meanings that are ALMOST right (`near-miss.ts`), and only where what
  // they change is a part of the line no German word gives away
  // (`turnsOnOpaque`): «nöd» taken out tests «nöd»; «Friitig» made «Samstag»
  // tests nothing. Never another line of the scene: an unrelated meaning is
  // filler, rejected on sight.
  const wrong: string[] = standardInScope().fairMisses(item).filter((made) => !lines.some((l) => l.bridge.trim() === made.trim()));
  if (!item.correct && wrong.length < 2 && !wrong.includes(item.meaning) && standardInScope().claimFair(item)) wrong.push(item.meaning);
  // One fair near miss is a fair choice of two; filler to make it three is
  // not (2026-12-03: a line whose opaque word only one miss could turn on
  // was otherwise not asked at all).
  if (wrong.length < 1) return null;
  // Not two misses on two words (the hub, `missSets`): the same word turned
  // twice, or four options; else one miss, a choice of two.
  for (const set of [...missSets(truth, wrong), ...wrong.map((miss) => [miss])]) {
    const options = [truth, ...set].sort((a, b) => hash(`${a}:${item.id}`) - hash(`${b}:${item.id}`));
    const pick = { options, answer: options.indexOf(truth) };
    if (failures({ prompt: item.said, ...pick }, { grammar: grammar() }).length === 0) return pick;
  }
  return null;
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
export type WordAsk = {
  word: string;
  options: string[];
  answer: number;
  optionsIn: "bridge" | "target" | "plain" | "reader";
  means: string;
  /**
   * What the feedback teaches, beside the line's German (the standard's
   * fourth rule): the word's rule in one line — the lesson its meaning
   * question carries — and other course lines with the same word. For a
   * homograph, `also` is a line where it means the same and `otherwise` one
   * where it means the other thing.
   */
  lesson?: { id: LessonId; slots: Readonly<Record<string, string>> };
  also?: readonly CourseLine[];
  otherwise?: readonly CourseLine[];
  /**
   * A homograph in a line where it has its OTHER sense («Mir isch chalt»:
   * «mir» is «mir»): the same options, the other answer. Asked only as a
   * run's transfer (`planRun`), after the taught sense was asked on an
   * earlier line — so the learner has to read the line, not remember the
   * last answer (owner, 2026-12-03).
   */
  contrast?: true;
};

/** Every line of the course, for the feedback's other examples. */
function allCourseLines(): CourseLine[] {
  return scopedMemo("course-lines", () =>
    situationsInScope().flatMap((pack) => pack.situations.flatMap((scene) => scene.phrases.map((p) => ({ target: p.target, bridge: p.bridge })))),
  );
}

/** The feedback of a word asked in a line: its lesson and the other lines (`otherLines`). */
function teachingOf(line: RunLine, item: QuestionItem, contrast = false): Pick<WordAsk, "lesson" | "also" | "otherwise"> {
  const word = item.source.kind === "word" ? item.source.word : (item.focus ?? "");
  const key = word.toLowerCase();
  const other = packInScope().homographOther?.[key];
  const cues = packInScope().homographs?.[key];
  // In a contrast line the senses swap: «also» is the other sense's lines.
  const senses = other && cues ? (contrast ? { cues: other.cues, otherCues: cues } : { cues, otherCues: other.cues }) : {};
  const found = otherLines(word, allCourseLines(), { not: line.target, ...senses });
  const slots = item.slots ?? {};
  const rule = ruleOf({ id: item.lesson, slots: contrast ? { ...slots, means: slots.trap ?? "", trap: slots.means ?? "" } : slots });
  return {
    ...(rule ? { lesson: rule } : {}),
    ...(found.same.length > 0 ? { also: found.same } : {}),
    ...(found.other.length > 0 ? { otherwise: found.other } : {}),
  };
}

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
 * «gäll» before «nöd» before nothing at all for «scho». A homograph only
 * where the line's German shows the meaning it is taught with
 * (`showsMeaning`).
 */
function wordAsksOf(line: RunLine, words: readonly QuestionItem[]): WordAsk[] {
  const out: (WordAsk & { like: number })[] = [];
  const contrasts: WordAsk[] = [];
  const homographs = packInScope().homographs ?? {};
  for (const item of words) {
    if (item.source.kind !== "word" || !saysWord(line.target, item.source.word)) continue;
    const means = item.options[item.answer];
    if (means === undefined) continue;
    // The other sense, proven by the line's German: a contrast ask (`WordAsk.contrast`).
    const other = packInScope().homographOther?.[item.source.word.toLowerCase()];
    const taught = homographs[item.source.word.toLowerCase()];
    if (other && taught && provesMeaning(line.bridge, other.cues, taught)) {
      const at = item.options.findIndex((option) => option.toLowerCase() === other.means.toLowerCase());
      if (at >= 0 && item.lesson !== "homograph" && item.slots?.trap) {
        contrasts.push({ word: item.source.word, options: [...item.options], answer: at, optionsIn: item.optionsIn as WordAsk["optionsIn"], means: item.options[at]!, contrast: true, ...teachingOf(line, item, true) });
      }
      continue;
    }
    // A word spelled like another is asked only where the line's German shows
    // the meaning taught (`VarietyPack.homographs`): «Si hät…» is "sie hat",
    // not "sein".
    const cues = homographs[item.source.word.toLowerCase()];
    if (cues && !provesMeaning(line.bridge, cues, packInScope().homographOther?.[item.source.word.toLowerCase()]?.cues)) continue;
    const like = alike(item.source.word, means);
    if (like >= COGNATE) continue;
    out.push({ word: item.source.word, options: [...item.options], answer: item.answer, optionsIn: item.optionsIn as WordAsk["optionsIn"], means, like, ...teachingOf(line, item) });
  }
  return [
    ...out
      .sort((a, b) => a.like - b.like || a.word.localeCompare(b.word))
      .slice(0, WORDS_PER_LINE)
      .map(({ like: _like, ...ask }): WordAsk => (void _like, ask)),
    ...contrasts,
  ];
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
  notes: LookalikeNote[];
};

/**
 * Every word the course writes in the variety: the situations' lines and the
 * vocabulary with its forms and examples. A standard word in here is one the
 * course itself puts in a Zurich line, so it is never a certainly-wrong one
 * (`LookalikeContext`).
 */
export function courseWritten(): ReadonlySet<string> {
  return scopedMemo("course-written", () =>
    writtenWords([
      ...situationsInScope().flatMap((pack) => pack.situations.flatMap((scene) => scene.phrases.map((phrase) => phrase.target))),
      ...(packInScope().vocabulary ?? []).flatMap((entry) => [entry.target, ...(entry.forms ?? []).map((f) => f.target), ...(entry.example ? [entry.example.target] : [])]),
    ]),
  );
}

function notesOf(pair: readonly Lookalike[]): Which["notes"] {
  const swiss = new Set(packInScope().swissOrigins ?? []);
  return pair.map((made) => ({
    wrong: made.to,
    right: made.from,
    kind: made.kind,
    ...(made.origin ? { origin: made.origin } : {}),
    ...(made.noun ? { noun: made.noun } : {}),
    // Swiss German of another region: close, not wrong (`lookalikeVerdict`).
    ...(made.kind === "dialect" && made.origin && swiss.has(made.origin) ? { close: true as const } : {}),
  }));
}

function whichOf(line: RunLine, key: string, not?: Which): Which | undefined {
  // The first set that meets the standard, and not the lines `not` offers.
  const taken = not ? new Set(not.options) : new Set<string>();
  for (const set of lookalikeSets(line.target, packInScope(), key, { written: courseWritten() })) {
    const options = [line.target, ...set.map((l) => l.line)].sort((a, b) => hash(`${a}:${key}`) - hash(`${b}:${key}`));
    if (options.filter((o) => o !== line.target).some((o) => taken.has(o))) continue;
    const answer = options.indexOf(line.target);
    // The double change carries both wrong words: its notes are the two single changes'.
    if (failures({ prompt: line.bridge, options, answer }, { grammar: grammar() }).length === 0) return { options, answer, notes: notesOf(set.slice(0, 2)) };
  }
  return undefined;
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
function backOf(line: RunLine, key: string, not?: Which): Which | undefined {
  // The line among two of its look-alikes, where it has them: only knowing
  // the Zurich words tells them apart. Drawn on another key than «which one»,
  // and never the same three lines: asked both ways, the second would be
  // answered by remembering the first (103 lines were, 2026-12-16).
  // Only the line among versions of itself (the standard's second rule):
  // two OTHER lines of the scene beside it were filler, told apart by any
  // word of German. A line without look-alikes is asked another way.
  const back = whichOf(line, `back:${key}`, not);
  return back ? { ...back, ask: "back" } : undefined;
}

/**
 * One heard line and every way the run may ask it. `items` are the ledger
 * (the answer is recorded against them, whichever way it is asked); the
 * rest are the ways, each already held to the standard
 * (`questions/standard.ts`). `claim: false` — the line is read off its
 * German, so its «Stimmt das?» is never shown as a claim: it would be
 * checked against the German, not the Zurich German.
 */
export type FollowEntry = {
  line: number;
  items: readonly FollowItem[];
  words?: readonly WordAsk[];
  which?: Which;
  back?: Which;
  /** «Was isch gmeint?» with near-miss meanings (`pickOf`), when the standard allows one. */
  pick?: Pick3;
  claim?: false;
};

/** Whether an entry still has a way to be asked. */
function askable(entry: FollowEntry): boolean {
  const authored = entry.items.some((item) => item.kind !== "verify");
  const check = entry.items.some((item) => item.kind === "verify");
  return authored || (check && ((entry.words?.length ?? 0) > 0 || !!entry.which || !!entry.back || !!entry.pick || entry.claim !== false));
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
  follow: readonly FollowEntry[];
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

const AUTHORED_FOLLOW = new Set<PracticeItem["kind"]>(["gist", "clock", "reply"]);

export function lineOf(item: PracticeItem, scene: string): number | undefined {
  const source = item.source;
  return source.kind === "situation" && source.scene === scene ? source.line : undefined;
}

/** A scene's lines as a run (and the listening check) reads them. */
export function runLinesOf(scene: DisplayScene): RunLine[] {
  return scene.phrases.map((phrase, index) => ({
    index,
    target: phrase.target,
    bridge: phrase.bridge,
    direction: phrase.direction,
    speaker: phrase.speaker,
    addressee: phrase.addressee,
    ...(phrase.register ? { register: phrase.register } : {}),
    ...(phrase.answers !== undefined ? { answers: phrase.answers } : {}),
    beat: phrase.beat,
    ...(phrase.convention ? { convention: phrase.convention } : {}),
    reviewed: phrase.reviewed,
  }));
}

export function runSceneOf(scene: DisplayScene, items: readonly PracticeItem[]): RunScene {
  const lines = runLinesOf(scene);

  const own = items.filter((item) => lineOf(item, scene.id) !== undefined);
  const about = (line: number) => own.filter((item) => lineOf(item, scene.id) === line);

  // The pack's own meaning question for each word (`meaning:<word>`).
  // Only those asked from the variety: a word asked from German (a cognate) has Zurich options.
  const wordQuestions = items.filter((item): item is QuestionItem => item.kind === "meaning" && item.optionsIn === "bridge" && item.source.kind === "word");
  const follow: FollowEntry[] = [];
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
    // The other direction first: from the German, without the line just
    // heard to echo, it asks for the form itself. «Which one» takes another
    // set of look-alikes where the line has one.
    const back = checks.length > 0 ? backOf(line, `${scene.id}:${line.index}`) : undefined;
    const which = checks.length > 0 ? whichOf(line, `${scene.id}:${line.index}`, back) : undefined;
    // Held out for the listening check (`check/held.ts`): asked there, by ear, and nowhere else.
    const pick = checks[0] && !listeningHeld(scene.id, line.index) ? pickOf(lines, checks[0]) : null;
    const noClaim = !checks[0] || !standardInScope().askedAlone(checks[0]);
    const entry: FollowEntry = {
      line: line.index,
      items: questions,
      ...(words.length > 0 ? { words } : {}),
      ...(which ? { which } : {}),
      ...(back ? { back } : {}),
      ...(pick ? { pick } : {}),
      ...(noClaim ? { claim: false as const } : {}),
    };
    if (questions.length > 0 && askable(entry)) follow.push(entry);
    else readOnly.push({ line: line.index, why: questions.length > 0 ? "plain" : "weak" });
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
  /** How hard it is as a whole (`levelOfItems`), where its lines say. */
  level?: Level;
};

export function outlineOf(scene: RunScene): SceneOutline {
  const hear = scene.lines.filter((line) => line.direction === "hear").length;
  const level = levelOfItems([...scene.follow.flatMap((entry) => entry.items.slice(0, 1)), ...scene.build]);
  return {
    id: scene.id,
    domain: scene.domain,
    reasons: scene.reasons,
    lines: scene.lines.length,
    hear,
    say: scene.lines.length - hear,
    askable: scene.follow.map(({ line, items }) => ({ line, ids: items.map((item) => item.id) })),
    parts: scene.parts,
    ...(level ? { level } : {}),
  };
}

/** The run's ways of asking, as the audit and the balancer group them. */
export type RunAskKind = "word" | "pick" | "which" | "back";

/** Each way a run may ask a line, as a choice the solvers can try. */
export function runAsks(scene: RunScene): { kind: RunAskKind; line: number; word?: string; q: Choice }[] {
  const out: { kind: RunAskKind; line: number; word?: string; q: Choice }[] = [];
  for (const entry of scene.follow) {
    const line = scene.lines[entry.line]!;
    for (const w of entry.words ?? []) out.push({ kind: "word", line: entry.line, word: w.word, q: { prompt: w.word, options: w.options, answer: w.answer, word: w.word } });
    if (entry.pick) out.push({ kind: "pick", line: entry.line, q: { prompt: line.target, ...entry.pick } });
    if (entry.which) out.push({ kind: "which", line: entry.line, q: { prompt: line.bridge, options: entry.which.options, answer: entry.which.answer } });
    if (entry.back) out.push({ kind: "back", line: entry.line, q: { prompt: line.bridge, options: entry.back.options, answer: entry.back.answer } });
  }
  return out;
}

/**
 * Every scene's ways of asking, held to the standard TOGETHER: kind by kind
 * across all the scenes, the asks a solver wins most clearly are dropped
 * until none beats chance by more than the aim (`balance`), or until a kind
 * is down to `BALANCE_FLOOR` questions, where its average stops meaning
 * anything. A line left with no way to be asked is shown to be read.
 * Deterministic.
 */
export function standardRuns(given: readonly RunScene[]): RunScene[] {
  // A contrast ask (`WordAsk.contrast`) is only ever a transfer: kept where an
  // earlier line of the same part asks the word in its taught sense, and not
  // left to take a place in the balance it will never be asked in.
  const scenes = given.map((scene) => ({
    ...scene,
    follow: scene.follow.map((entry): FollowEntry => {
      if (!entry.words?.some((w) => w.contrast)) return entry;
      const part = scene.parts.find((p) => entry.line >= p.from && entry.line <= p.to);
      const taughtBefore = (word: string) =>
        scene.follow.some((f) => f.line < entry.line && (!part || f.line >= part.from) && (f.words ?? []).some((w) => w.word === word && !w.contrast));
      const words = entry.words.filter((w) => !w.contrast || taughtBefore(w.word));
      const { words: _words, ...rest } = entry;
      void _words;
      return words.length > 0 ? { ...rest, words } : rest;
    }),
  }));
  const all =scenes.flatMap((scene, s) => runAsks(scene).map((ask) => ({ ...ask, s })));
  const kept = new Set<string>();
  const keyOf = (s: number, kind: RunAskKind, line: number, word?: string) => `${s}:${kind}:${line}:${word ?? ""}`;
  // The ways each line is asked, by kind: a line's last way is dropped last (`balance`).
  const lineKey = (a: { s: number; line: number }) => `${a.s}:${a.line}`;
  const kinds = ["word", "pick", "which", "back"] as const;
  const counts = new Map<string, number>();
  for (const a of all) counts.set(`${a.kind}|${lineKey(a)}`, (counts.get(`${a.kind}|${lineKey(a)}`) ?? 0) + 1);
  const count = (kind: RunAskKind, key: string) => counts.get(`${kind}|${key}`) ?? 0;
  const settled = new Map<string, number>();
  kinds.forEach((kind, k) => {
    const elsewhere = (key: string) => (settled.get(key) ?? 0) + kinds.slice(k + 1).reduce((n, later) => n + count(later, key), 0);
    for (const ask of balance(all.filter((a) => a.kind === kind), (a) => scoredOf(a.q, solversFor(grammar())), BALANCE_AIM, { group: lineKey, elsewhere, floor: BALANCE_FLOOR })) {
      kept.add(keyOf(ask.s, ask.kind, ask.line, ask.word));
      settled.set(lineKey(ask), (settled.get(lineKey(ask)) ?? 0) + 1);
    }
  });
  return scenes.map((scene, s) => {
    const follow: FollowEntry[] = [];
    const readOnly = [...scene.readOnly];
    for (const entry of scene.follow) {
      const words = (entry.words ?? []).filter((w) => kept.has(keyOf(s, "word", entry.line, w.word)));
      const next: FollowEntry = {
        line: entry.line,
        items: entry.items,
        ...(entry.claim === false ? { claim: false as const } : {}),
        ...(words.length > 0 ? { words } : {}),
        ...(entry.which && kept.has(keyOf(s, "which", entry.line)) ? { which: entry.which } : {}),
        ...(entry.back && kept.has(keyOf(s, "back", entry.line)) ? { back: entry.back } : {}),
        ...(entry.pick && kept.has(keyOf(s, "pick", entry.line)) ? { pick: entry.pick } : {}),
      };
      if (askable(next)) follow.push(next);
      else readOnly.push({ line: entry.line, why: "plain" });
    }
    // No bare «Stimmt das?» in a run (owner, 2026-12-05: none in a sitting,
    // a test or a game). A line whose only way to be asked is a claim is read
    // instead: true-or-false is half a guess, and a learner who reads the
    // line loses nothing a coin toss would have shown (`weak`).
    const only = (e: FollowEntry) => !e.words && !e.which && !e.back && !e.pick && !e.items.some((i) => i.kind !== "verify");
    const dropped = new Set(follow.filter(only).map((e) => e.line));
    for (const line of dropped) readOnly.push({ line, why: "weak" });
    readOnly.sort((a, b) => a.line - b.line);
    return { ...scene, follow: follow.filter((e) => !dropped.has(e.line)), readOnly };
  });
}
