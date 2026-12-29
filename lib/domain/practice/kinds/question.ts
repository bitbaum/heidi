import { bridgeGrammar, type VarietyPack, type VocabularyEntry } from "../../../variety/pack.ts";
import { SPEED_WORDS } from "../../../variety/packs/word-relations.ts";
import { saysWord } from "../../../text/words.ts";
import { lookAlike, resembles } from "../../../text/look-alike.ts";
import { QUESTION_OPTIONS, type QuestionItem } from "../types.ts";
import { clockItem, gistItem, place, replyItem, transformItem, type Library } from "../templates/template.ts";
import { authoredFor } from "../../../variety/authored.ts";
import { words } from "./text.ts";
import { closenessOf, ruleBehind, yardstickOf } from "../../vocabulary/distance.ts";
import type { ExerciseKind, Material } from "./kind.ts";
import { failures, provesMeaning } from "../../questions/standard.ts";
import { decoysOf, fieldOf } from "./field.ts";

/**
 * The five kinds built on `QuestionItem` — four authored through the template
 * layer, one generated from the vocabulary.
 *
 * They are separate kinds, not one, because the session's round-robin is per
 * kind: a sitting should meet a reply, a reading of a line and a time the way
 * it meets an article and a gapped passage, rather than one of the five at a
 * time. All five are tap-and-one-decision and objective, so all five can
 * appear in a test run too.
 */

function library(material: Material): Library {
  return { pack: material.pack, situations: material.situations };
}

function defined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

export const REPLY_KIND: ExerciseKind = {
  id: "reply",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (m) => authoredFor(m.pack).reply.map((t) => replyItem(t, library(m))).filter(defined),
};

export const GIST_KIND: ExerciseKind = {
  id: "gist",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (m) => authoredFor(m.pack).gist.map((t) => gistItem(t, library(m))).filter(defined),
};

export const TRANSFORM_KIND: ExerciseKind = {
  id: "transform",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (m) => authoredFor(m.pack).transform.map((t) => transformItem(t, library(m))).filter(defined),
};

export const CLOCK_KIND: ExerciseKind = {
  id: "clock",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (m) => authoredFor(m.pack).clock.map((t) => clockItem(t, library(m))).filter(defined),
};

/**
 * Whether two glosses could be the same answer.
 *
 * Shared words of three letters or more, either way round: `dänk` is glossed
 * «wohl, doch» and `äbe` would be ruled out beside anything glossed «doch».
 * It over-refuses, which is the right direction — a lost distractor costs
 * nothing, a distractor that is secretly correct costs every verdict after it.
 */
export function glossesOverlap(a: string, b: string): boolean {
  const left = words(a.toLowerCase()).filter((w) => w.length >= 3);
  const right = words(b.toLowerCase()).filter((w) => w.length >= 3);
  if (a.trim().toLowerCase() === b.trim().toLowerCase()) return true;
  // A shared word, or one word inside the other: `zuhören` against `hören`
  // is the same act for anybody choosing quickly, and `Mittagessen` against
  // `Essen` is a defensible answer marked wrong.
  return left.some((l) => right.some((r) => l === r || (Math.min(l.length, r.length) >= 4 && (l.includes(r) || r.includes(l)))));
}

/**
 * "What does this word mean?" — four German glosses, one of them the pack's.
 *
 * WHY, WHEN `card` AND `match` ALREADY ASK MEANINGS. A card is self-marked and
 * a grid asks four at once; neither can set a TRAP. For the words a German
 * reader is sure they know — `schmöcke`, `Finke`, `Eschtrich` — the pack
 * records the meaning they will wrongly reach for (`mistakenFor`), and that
 * meaning is offered as one of the options. Choosing it is the exact mistake
 * the word is on the list for, made safely, with the lesson on the next line.
 *
 * THE WORD IS SHOWN IN ITS SENTENCE when the pack has one, without the German
 * underneath — the German would print the answer. A word met in a sentence is
 * a word; a word met alone is a flashcard.
 *
 * Distractors are other words' glosses of the same kind, the ones that look
 * most like the word first (see LOOK-ALIKES FIRST below), skipping any that
 * could share an answer (`glossesOverlap`).
 */
/** How much a same-group gloss is preferred over an equally look-alike one from elsewhere. */
const SAME_GROUP_BONUS = 0.1;
/** How far the answer may out-resemble every wrong option before the question gives itself away. */
const GIVEAWAY_MARGIN = 0.1;

/** How much two words look alike (`lib/text/look-alike.ts`); exported here for the tests that measure it. */
export { lookAlike };

export function meaningItems(
  pack: VarietyPack,
  { giveaways = false, lines = [] }: { giveaways?: boolean; lines?: readonly { target: string; bridge: string }[] } = {},
): QuestionItem[] {
  const vocabulary = pack.vocabulary ?? [];
  const grammar = bridgeGrammar(pack);
  /**
   * NOT THE GREETINGS. «Ade», «Tschüss» and «Uf Widerluege» are glossed with
   * different German words that mean the same thing, and no rule over glosses
   * can tell a synonym from a distractor. Measured, not feared: the first run
   * offered «Tschüss» as a wrong answer for «Ade». The greetings stay in the
   * cards and the grid, which do not mark one gloss against another.
   */
  const eligible = vocabulary.filter((entry) => {
    if (entry.group === "greetings") return false;
    const target = entry.target.trim();
    const bridge = entry.bridge.trim();
    return target && bridge && !/\s/.test(target) && target.toLowerCase() !== bridge.toLowerCase();
  });

  const items: QuestionItem[] = [];
  for (const [index, entry] of eligible.entries()) {
    /**
     * THE CONFUSION FIRST (the standard, `lib/domain/questions/standard.ts`).
     * The meaning a German reader reaches for: the pack's `mistakenFor`, or
     * the other meaning of a homograph («mir»: «wir» and «mir»). For a
     * homograph that is not a trap but a second right answer elsewhere, so
     * it is asked only in a sentence whose German shows the taught meaning,
     * and its lesson says the word has both.
     */
    const homograph = pack.homographOther?.[entry.target.trim().toLowerCase()];
    const taughtCues = pack.homographs?.[entry.target.trim().toLowerCase()];
    const trap = entry.mistakenFor?.trim() ?? homograph?.means;
    const chosen: string[] = trap ? [trap] : [];

    /**
     * Walk the group from a point that moves with the entry, so neighbours in
     * the list do not all get the same three distractors — twice: first only
     * glosses of the same KIND of word, then any.
     *
     * The same kind because a noun among verbs answers itself: offered
     * «Dachboden», «umziehen», «zuhören» and «Fussbodenbelag» for `Eschtrich`,
     * a reader discards the two verbs without reading the word. German writes
     * its nouns with a capital, so the gloss says which is which for free.
     *
     * A gloss with a comma in it — «wohl, doch», «eben, genau» — is a word
     * with several senses, and one of them may be the answer's. It can be an
     * answer; it is never offered as a wrong one.
     */
    /**
     * LOOK-ALIKES FIRST (owner, 2026-12-01: "vagina or Regierung, that's a
     * bad question"). Most Zurich words look like their German meaning —
     * «Regierig», Regierung — so a reader who knows no Zurich German picks
     * the option that looks most like the word and is right. Measured on
     * this pack before the change: such a solver (`lookAlike`, letter pairs)
     * answered 71% of these questions, against 25% by chance. So the wrong
     * answers are ranked by how much they look like the WORD — Regierung,
     * Rechnung, Regel — and the one that resembles it is no longer the
     * giveaway. Same kind of word only (a noun among verbs answers itself),
     * the same group preferred, ties broken by a point that moves with the
     * entry so neighbours in the list do not all get the same three.
     *
     * A gloss with a comma in it — «wohl, doch», «eben, genau» — is a word
     * with several senses, and one of them may be the answer's. It can be an
     * answer; it is never offered as a wrong one.
     */
    const target = entry.target.trim();
    const means = entry.bridge.trim();
    /**
     * AS ALIKE AS THE ANSWER, NOT MORE (2026-12-03). Ranking the wrong
     * glosses by how much they look like the word (above) beat the reader who
     * picks the look-alike — and handed the game to the reader who picks the
     * one that looks LEAST like it: measured, right 56% of the time against
     * 25% by chance. So a wrong gloss is now one that looks like the word
     * about as much as the right one does (`resembles`, which also sees
     * consonant skeletons: «gah» and «gehen»). Then neither rule finds it.
     */
    const answerLooks = resembles(target, means);
    /**
     * THE SAME FIELD OF MEANING (`VarietyPack.semanticFields`), not merely
     * the same kind of word. G, 2026-12-06: «Säckli» offered «Mann» and
     * «Schwester» beside «Tüte», "obviously it's not a man or a sister".
     * Another noun is not a plausible meaning; another thing you bring home
     * from the shop is. A word in no field gets no meaning question.
     */
    const field = fieldOf(pack, target);
    if (!field) continue;
    /**
     * The field's course words first, then its decoys (`fieldDecoys`): the
     * same kind of thing the course has no Zurich word for — a basket or a box
     * beside «Säckli», the course's only container. A decoy is a meaning in
     * the bridge language, never a Zurich word, so it needs no source.
     */
    const others = eligible.filter((other) => other !== entry && fieldOf(pack, other.target) === field);
    const pool = [
      ...others.map((other) => ({ gloss: other.bridge.trim(), bonus: other.group === entry.group ? SAME_GROUP_BONUS : 0 })),
      ...decoysOf(pack, field).map((gloss) => ({ gloss, bonus: -SAME_GROUP_BONUS })),
    ]
      .map(({ gloss, bonus }, i, all) => ({
        gloss,
        score: -Math.abs(resembles(target, gloss) - answerLooks) + bonus,
        turn: (i + index * 7) % all.length,
      }))
      .sort((a, b) => b.score - a.score || a.turn - b.turn);
    for (const { gloss } of pool) {
      if (chosen.length >= QUESTION_OPTIONS - 1) break;
      if (gloss.includes(",")) continue;
      if (glossesOverlap(gloss, means)) continue;
      if (chosen.some((c) => glossesOverlap(c, gloss))) continue;
      chosen.push(gloss);
    }
    // Too few meanings of the word's own kind: no question, on every surface.
    // The reading shelf once filled the gap with any kind («wo»: «der, die,
    // das» beside «nicht» and «auch», owner's phone, 2026-12-03) — answered
    // by elimination, which is rule 2 of `standard.ts`.
    if (chosen.length < QUESTION_OPTIONS - 1) continue;

    const id = `meaning:${target.toLowerCase()}`;
    /**
     * A COGNATE IS ASKED THE OTHER WAY ROUND. «gah» means «gehen», «säge»
     * «sagen»: when the answer looks like the word by a clear margin over
     * every wrong option, the question is answered by its spelling, not by
     * knowing Zurich German (owner's phone, 2026-12-03: "gah: zahlen /
     * erzählen / fahren / gehen"). Such a word is asked from German: «Which
     * is the Zurich German word for "gehen"?», among course words that look
     * like «gehen» about as much as «gah» does and mean something else
     * (`reverseOf`). Telling «gah» from «gä» and «ghöre» is the thing a
     * German reader has to learn. `giveaways` keeps the easy direction, for
     * the one caller that names its word itself (the reading shelf).
     */
    const cognate = !trap && chosen.every((gloss) => answerLooks - resembles(target, gloss) > GIVEAWAY_MARGIN);
    if (cognate && !giveaways) {
      const reverse = reverseOf(entry, eligible, index, (word) => fieldOf(pack, word) === field);
      if (reverse) {
        items.push({
          id,
          kind: "meaning",
          marking: "objective",
          german: means,
          focus: target,
          ...place(id, target, reverse),
          optionsIn: "target",
          ...lessonFor(entry, pack, trap),
          source: { kind: "word", word: entry.target, group: entry.group },
        });
      }
      continue;
    }

    let inSentence = entry.example && saysWord(entry.example.target, target) ? entry.example.target : undefined;
    // A homograph alone has two right answers: it is asked in a sentence
    // whose German shows the taught meaning — its example, or the shortest
    // course line that does — or not at all.
    if (taughtCues) {
      // And not the other meaning as well: «Ah, wo dänn?» is «Ah, wo dann?»,
      // whose comma before «wo» is not a relative clause.
      const otherCues = pack.homographOther?.[target.toLowerCase()]?.cues ?? [];
      const only = (bridge: string) => provesMeaning(bridge, taughtCues, otherCues);
      const shows = entry.example && inSentence && only(entry.example.bridge);
      if (!shows) {
        inSentence = [...lines]
          .filter((l) => saysWord(l.target, target) && only(l.bridge))
          .sort((a, b) => a.target.length - b.target.length || a.target.localeCompare(b.target))[0]?.target;
      }
      if (!inSentence) continue;
    }

    /**
     * THE STANDARD, BEFORE GIVING UP ON THE WORD (2026-12-06). The bank keeps
     * a question only if no blind solver beats it (`questions/standard.ts`:
     * the odd one out, the longest, the filler…). Three options from one
     * tight field are fewer to choose from, and the first three can fail
     * where another three from the SAME field pass («Dokter»: Friseur /
     * Hauswart / Polizist has an odd one out; another job does not). So
     * other sets of the field's options are tried, in a fixed order, before
     * the bank drops the word, and with it the word's ask in every situation
     * run (`situations/scene.ts`). Never a set that gives the answer away by
     * its spelling.
     */
    const allowed = trap ? [trap] : [];
    const fair = (wrong: readonly string[]) => failures({ prompt: target, ...place(id, means, wrong), word: target }, { filler: true, allowed, grammar }).length === 0;
    const givesAway = (wrong: readonly string[]) => !trap && wrong.every((gloss) => answerLooks - resembles(target, gloss) > GIVEAWAY_MARGIN);
    const sets = otherSets(trap ? [trap] : [], pool.map((p) => p.gloss).filter((g) => !g.includes(",") && !glossesOverlap(g, means) && g !== trap));
    const wrong = fair(chosen) ? chosen : (sets.find((set) => fair(set) && !givesAway(set)) ?? chosen);
    /**
     * FRESH WRONG OPTIONS EACH TIME (owner, 2026-12-16: «you keep showing me
     * the same exercises»). Up to `ALTERNATIVE_SETS` other sets from the same
     * window, each fair and no giveaway on its own; the screen draws one per
     * showing (`present.ts`). A set holding the declared confusion keeps it.
     */
    const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((g) => b.includes(g));
    const alternatives = fair(wrong)
      ? sets.filter((set) => !same(set, wrong) && fair(set) && !givesAway(set)).slice(0, ALTERNATIVE_SETS)
      : [];

    items.push({
      id,
      kind: "meaning",
      marking: "objective",
      said: inSentence ?? target,
      focus: target,
      ...(entry.article && !inSentence ? { focusArticle: entry.article } : {}),
      ...place(id, means, wrong),
      ...(alternatives.length > 0 ? { alternatives } : {}),
      optionsIn: "bridge",
      ...lessonFor(entry, pack, trap),
      source: { kind: "word", word: entry.target, group: entry.group },
    });
  }
  return items;
}

/** How many of a field's options, in their order, other sets are drawn from. */
const OTHER_SET_WINDOW = 9;

/** How many other fair sets of wrong options a meaning question keeps for later showings. */
export const ALTERNATIVE_SETS = 4;

/**
 * Every set of three wrong options that starts with `fixed` (the named
 * confusion, if any) and takes the rest from the first `OTHER_SET_WINDOW`
 * candidates, in order, no two of them overlapping. Deterministic.
 */
function otherSets(fixed: readonly string[], candidates: readonly string[]): string[][] {
  const need = QUESTION_OPTIONS - 1 - fixed.length;
  const window = candidates.slice(0, OTHER_SET_WINDOW);
  const out: string[][] = [];
  const walk = (from: number, set: string[]) => {
    if (set.length === need) {
      out.push([...fixed, ...set]);
      return;
    }
    for (let i = from; i < window.length; i++) {
      const gloss = window[i]!;
      if ([...fixed, ...set].some((c) => glossesOverlap(c, gloss))) continue;
      walk(i + 1, [...set, gloss]);
    }
  };
  walk(0, []);
  return out;
}

/**
 * Three Zurich words to set beside `entry`'s when it is asked from German:
 * real course words of the same kind (noun or not), whose meanings do not
 * overlap with it, that look like the German word about as much as the
 * right Zurich word does. Every option is a word of the course with its own
 * meaning, so nothing is invented and none of them can secretly be right.
 * Undefined when the course has fewer than three.
 */
function reverseOf(entry: VocabularyEntry, eligible: readonly VocabularyEntry[], index: number, sameField: (word: string) => boolean): string[] | undefined {
  const target = entry.target.trim();
  const means = entry.bridge.trim();
  const own = new Set([target, ...(entry.forms ?? []).map((f) => f.target.trim())].map((w) => w.toLowerCase()));
  const looks = resembles(target, means);
  // The words and their one-word forms: «gä» (geben), «gseh» (sehen) and
  // «seit» (sagt) are as much course words with their own meaning as the
  // headwords are.
  // The same group of the course (`VocabularyEntry.group`) and never a rude
  // word: «Zwiebel» was offered «Zibele», «Rüebli», «Tubel» (an insult) and
  // «Billett» (a ticket) — two of them no kind of food (owner, 2026-12-03).
  // The same field of meaning, like the other direction: «Zwiebel» among
  // foods, never among tickets.
  const words = eligible
    .filter((other) => other !== entry && sameField(other.target) && other.register !== "rude")
    .flatMap((other) => [
      { word: other.target.trim(), means: other.bridge.trim(), group: other.group },
      ...(other.forms ?? []).map((f) => ({ word: f.target.trim(), means: f.bridge.trim(), group: other.group })),
    ])
    .filter((w) => !/\s/.test(w.word) && !own.has(w.word.toLowerCase()))
    .filter((w) => !glossesOverlap(w.means, means) && w.word.toLowerCase() !== means.toLowerCase());
  const pool = words
    .map((other, i) => ({
      word: other.word,
      score: -Math.abs(resembles(other.word, means) - looks) + (other.group === entry.group ? SAME_GROUP_BONUS : 0),
      turn: (i + index * 7) % words.length,
    }))
    .sort((a, b) => b.score - a.score || a.turn - b.turn);
  const chosen: string[] = [];
  for (const { word } of pool) {
    if (chosen.length >= QUESTION_OPTIONS - 1) break;
    if (chosen.some((c) => c.toLowerCase() === word.toLowerCase())) continue;
    // As German-looking as the answer, or the answer is the one option that
    // looks like the German word and is found by its shape: then there is
    // no fair question from German either, and the word is not asked.
    if (looks - resembles(word, means) > GIVEAWAY_MARGIN) continue;
    chosen.push(word);
  }
  return chosen.length === QUESTION_OPTIONS - 1 ? chosen : undefined;
}

/**
 * «Which is the Zurich German word for "Tüte"?» — the PRODUCTIVE choice for
 * every word whose meaning question asks the other way round (G, 2026-12-06:
 * "which direction is more useful"). Not in the published bank: a sitting
 * seats one when the word's rung asks for it (`ladder.ts`, rung 1), in place
 * of the word's meaning or sentence question, so the bank's counts and a
 * test run's questions stay as they are.
 *
 * The wrong options are other course words of the same field of meaning that
 * look like the German word about as much as the right one does
 * (`reverseOf`): never a word found by its spelling. A word with no such
 * three has no productive choice; its ladder goes from recognising to tiles.
 */
export function sayItems(pack: VarietyPack, lines: readonly { target: string; bridge: string }[] = []): QuestionItem[] {
  const asked = new Map(meaningItems(pack, { lines }).map((item) => [item.id, item]));
  const vocabulary = pack.vocabulary ?? [];
  const eligible = vocabulary.filter((entry) => {
    if (entry.group === "greetings") return false;
    const target = entry.target.trim();
    const bridge = entry.bridge.trim();
    return target && bridge && !/\s/.test(target) && target.toLowerCase() !== bridge.toLowerCase();
  });
  const out: QuestionItem[] = [];
  for (const [index, entry] of eligible.entries()) {
    const target = entry.target.trim();
    const meaning = asked.get(`meaning:${target.toLowerCase()}`);
    // Only beside a meaning question asked from Zurich German: a cognate is already asked this way.
    if (!meaning || meaning.optionsIn !== "bridge") continue;
    const field = fieldOf(pack, target);
    if (!field) continue;
    const reverse = reverseOf(entry, eligible, index, (word) => fieldOf(pack, word) === field);
    if (!reverse) continue;
    const id = `say:${target.toLowerCase()}`;
    const trap = entry.mistakenFor?.trim() ?? pack.homographOther?.[target.toLowerCase()]?.means;
    out.push({
      id,
      kind: "meaning",
      marking: "objective",
      german: entry.bridge.trim(),
      focus: target,
      ...place(id, target, reverse),
      optionsIn: "target",
      ...lessonFor(entry, pack, trap),
      source: { kind: "word", word: entry.target, group: entry.group },
    });
  }
  return out;
}

export function relationItems(pack: VarietyPack): QuestionItem[] {
  const speed = SPEED_WORDS[pack.tag];
  if (!speed) return [];
  const { target } = speed;
  const entry = pack.vocabulary?.find((word) => word.target === target);
  if (!entry) return [];
  return (["synonym", "antonym"] as const).map((relation) => {
    const [correct, ...wrong] = speed[relation];
    const id = `meaning:speed:${relation}`;
    return {
      id,
      kind: "meaning",
      marking: "objective",
      said: target,
      focus: target,
      relation,
      ...place(id, correct, wrong),
      optionsIn: "target",
      lesson: "word",
      source: { kind: "word", word: target, group: entry.group },
    };
  });
}

export const MEANING_KIND: ExerciseKind = {
  id: "meaning",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (m) => meaningItems(m.pack, { lines: m.situations.flatMap((d) => d.situations.flatMap((scene) => scene.phrases)) }),
};

/**
 * What the verdict teaches about a word depends on how it is reached from
 * German. «rede» is «reden» without its -n — saying "remember it in a
 * sentence" about it, as every word once got, teaches nothing. A rule word
 * names its rule; only a word nothing in German leads to is "learn this one".
 */
function lessonFor(
  entry: VocabularyEntry,
  pack: VarietyPack,
  trap: string | undefined,
): Pick<QuestionItem, "lesson" | "slots"> {
  const word = entry.target.trim();
  const means = entry.bridge.trim();
  const homograph = pack.homographOther?.[word.toLowerCase()];
  if (trap && homograph) return { lesson: homograph.lesson ?? "homograph", slots: { word, means, trap } };
  if (trap) return { lesson: "false-friend", slots: { word, means, trap } };
  const closeness = closenessOf(entry, yardstickOf(pack));
  if (closeness === "same" || closeness === "close") return { lesson: "word-close", slots: { word, means } };
  const behind = closeness === "rule" ? ruleBehind(entry, pack.correspondences, pack.orthography.locale) : undefined;
  if (behind) return { lesson: "word-rule", slots: { word, means, rule: behind.rule, example: behind.example ?? behind.rule } };
  return { lesson: "word", slots: { word, means } };
}
