import { SESSION_SIZE, type PracticeItem } from "./types.ts";
import { sizedFor, type SessionLength } from "../profile/preferences.ts";
import { KINDS } from "./kinds/registry.ts";
import type { Answering } from "./kinds/kind.ts";
import { KIND_META, type Skill } from "./kinds/meta.ts";
import { DRILL_SKILLS, type Scope } from "./scope.ts";

/**
 * The two things a learner is actually choosing when they open this page, and
 * they are not the same choice.
 *
 * WHAT WENT WRONG WITHOUT THIS. There was one drill. It mixed tapping, typing
 * and self-marked reveals into the same eight questions, so a person on a tram
 * holding a coffee got a text field every third item, and a person who had sat
 * down to write got two taps and a matching grid. The complaint was exact:
 * "typing every time is annoying — there should be typing exercises, but those
 * should be separate."
 *
 * They are separate now, along two axes that vary independently:
 *
 *   MODE — what you are asked to DO. Tap an option, write an answer, or turn
 *     a card over. This is about the hands, and it is the axis the tram
 *     decides.
 *
 *   FLOW — when you find out. Straight away, or at the end. This is about what
 *     the sitting is FOR, and it is a bigger difference than it looks: a drill
 *     that answers immediately is teaching, and a run of questions that holds
 *     its answers back is measuring. Mixing them gives you something that
 *     measures badly and teaches badly.
 *
 * Every combination is legal and none of them is a setting buried in a
 * preferences page — they are four buttons and two buttons, both in the URL,
 * so a link can carry "write, test" to somebody.
 */

/**
 * What a sitting is made of, as the learner chooses it.
 *
 * TWO WAYS TO NARROW, BOTH DERIVED FROM THE KINDS, never listed here.
 *
 *   by what is PRACTISED — `understand`, `words`, `grammar`, `write`: the
 *     skill each kind declares in `kinds/meta.ts`. These are the modes the
 *     chooser shows, because "what do I want to get better at" is the
 *     question a learner arrives with. Seventeen kinds are too many to pick
 *     from and one drill is too few to steer; five named mixes are neither.
 *
 *   by what the HANDS do — `tap`, `card`: the `answering` each kind declares
 *     in `kinds/`. `card` is in the chooser (it is the fast one); `tap` is
 *     kept for the links that carry it and is no longer offered — a learner
 *     who wants no keyboard gets that from `understand`, `words` and
 *     `grammar`, which hold no typed kind.
 *
 * A list of kind ids per mode in this file would be the second place a kind
 * is classified, and the one that silently stops matching the first — exactly
 * the drift the kind registry was built to end. So a mode is a rule over what
 * the kind already says about itself (`MODE_RULE`), and `mode.test.ts` checks
 * that every kind lands in at least one of the practised modes.
 */
export type Mode = "mixed" | "understand" | "words" | "grammar" | "write" | "card" | "tap";

/** Every mode a URL may carry. */
export const MODES: readonly Mode[] = ["mixed", "understand", "words", "grammar", "write", "card", "tap"];

/** The modes the chooser offers, in the order it shows them. */
export const OFFERED_MODES: readonly Mode[] = ["mixed", "understand", "words", "grammar", "write", "card"];

const MODE_RULE: Record<Exclude<Mode, "mixed">, (kind: { answering: Answering; skill: Skill }) => boolean> = {
  // Hear or read it and get the meaning.
  understand: (kind) => kind.skill === "understand",
  // Single words: what they mean, which one fits.
  // The polite word for the blunt one is a choice of word too.
  words: (kind) => kind.skill === "words" || kind.skill === "register",
  // Verb forms, articles and the sound rules.
  grammar: (kind) => kind.skill === "forms" || kind.skill === "articles" || kind.skill === "sounds",
  // Saying it yourself: build the sentence, translate it, pick the one that says it.
  write: (kind) => kind.skill === "produce",
  card: (kind) => kind.answering === "card",
  tap: (kind) => kind.answering === "tap",
};

export const DEFAULT_MODE: Mode = "mixed";

export function isMode(value: unknown): value is Mode {
  return typeof value === "string" && (MODES as readonly string[]).includes(value);
}

/**
 * When the learner finds out whether they were right.
 *
 * `practice` — after each item, with the explanation and the link to where it
 *   is taught. This is the teaching flow and it stays the default, because
 *   somebody who has not met the material yet is served by being told
 *   immediately and not by being scored.
 *
 * `test` — at the end, all of it at once, with an explanation per item. The
 *   run itself is silent: no verdict, no colour, no hint that the last answer
 *   landed. That silence is the whole point, because feedback after each item
 *   changes what the next item measures.
 */
export type Flow = "practice" | "test";

export const FLOWS: readonly Flow[] = ["practice", "test"];

export const DEFAULT_FLOW: Flow = "practice";

export function isFlow(value: unknown): value is Flow {
  return typeof value === "string" && (FLOWS as readonly string[]).includes(value);
}

/**
 * How many items a test run holds, and the timer it offers.
 *
 * TWENTY, against a practice sitting's eight. A sitting is short because you
 * should be able to finish one at a tram stop and open it again tomorrow; a
 * test is longer because eight items is not a measurement of anything — four
 * lucky taps out of eight is a plausible accident, and out of twenty it is not.
 *
 * THE TIMER IS OFF BY DEFAULT AND EXTENDABLE ON DEMAND. A clock makes a test
 * feel like a test, and it makes some people freeze; this product has no
 * business deciding which of those a given person is. So it starts absent, it
 * is switched on by pressing a number of minutes, and it can always be given
 * more. A run that reaches zero marks nothing and fails nobody — it stops
 * offering further questions and shows the answers to what was already done.
 */
export const TEST_SIZE = 20;

/**
 * The fewest markable questions a scope needs before it offers a test.
 *
 * Half a run. The argument for twenty above is the argument against two: a
 * topic with two markable questions produced a "test" of two taps under a
 * three-minute clock, which measures nothing and says it measured something.
 * Below this the scope is practised, not tested, until it has the material.
 */
export const TEST_MIN = TEST_SIZE / 2;

/** Whether this pool holds enough markable questions for a test. */
export function testable(pool: readonly PracticeItem[]): boolean {
  return itemsFor(pool, "mixed", "test").length >= TEST_MIN;
}

/** The lengths offered, in minutes, and what one press of "more time" adds. */
export const TEST_MINUTES = [3, 5, 10] as const;
export const TEST_EXTEND_MINUTES = 3;


/**
 * The kinds a test may draw from: markable without anybody's opinion, AND
 * finished in one move.
 *
 * Both conditions, and they are different. `marking` is the principle — §6
 * forbids grading a typed dialect answer, and a self-marked card measures
 * nothing. `decisions` is the pace: a run of twenty is meant to move, and a
 * matching grid is half a minute of moving attention around a board. A test
 * made of six grids would be honest and would feel like homework.
 */
const TEST_KINDS = new Set(
  KINDS.filter((kind) => kind.marking === "objective" && kind.decisions === "one").map((kind) => kind.id),
);

/**
 * A test may only ask questions this product can mark.
 *
 * NOT A LIMITATION — THE POINT. §6: Zurich German has no settled orthography,
 * so a machine that grades a typed dialect answer eventually tells somebody
 * their spelling is wrong when it is not, in a language where they cannot
 * argue back. And a self-marked reveal is the learner grading themselves,
 * which is a fine way to study and a meaningless way to be measured.
 *
 * So a test is built from the objective kinds only, and the page says so
 * rather than quietly dropping half the material. That constraint is also the
 * only thing that would make a later certificate mean anything: every question
 * in it has an answer defined by a rule or a field in the pack, and no model
 * was asked.
 */
export function markableInTest(item: PracticeItem): boolean {
  return TEST_KINDS.has(item.kind);
}

/** The kinds each mode holds. Built from the registry and `KIND_META`, once. */
export const MODE_KINDS: ReadonlyMap<Mode, ReadonlySet<PracticeItem["kind"]>> = new Map(
  MODES.map((mode) => [
    mode,
    new Set(
      KINDS.filter(
        (kind) => mode === "mixed" || MODE_RULE[mode]({ answering: kind.answering, skill: KIND_META[kind.id].skill }),
      ).map((kind) => kind.id),
    ),
  ]),
);

/** Whether an item belongs in this mode. `mixed` takes everything. */
export function inMode(item: PracticeItem, mode: Mode): boolean {
  return MODE_KINDS.get(mode)!.has(item.kind);
}

/**
 * The pool, narrowed to what this sitting asks for.
 *
 * Both filters in one place because they compose in one order, and a caller
 * getting that order wrong is a bug nobody would see: a test in write mode has
 * to drop the typed kinds — they are not markable — and what is left is
 * nothing at all rather than a quietly different test. The page checks for
 * empty and says which of the two choices emptied it.
 */
export function itemsFor(items: readonly PracticeItem[], mode: Mode, flow: Flow): PracticeItem[] {
  return items.filter((item) => inMode(item, mode) && (flow === "practice" || markableInTest(item)));
}

/** Read the mode out of a URL's parameters, falling back to the default. */
export function parseMode(params: Record<string, string | string[] | undefined>): Mode {
  const raw = params.mode;
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  return isMode(value) ? value : DEFAULT_MODE;
}

/** The same, for the flow. */
export function parseFlow(params: Record<string, string | string[] | undefined>): Flow {
  const raw = params.flow;
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  return isFlow(value) ? value : DEFAULT_FLOW;
}

/**
 * How many items a sitting holds, which depends on what the sitting IS.
 *
 * `SESSION_SIZE` is eight, and the reasoning behind it still holds: a sitting
 * you can finish at a tram stop is one you open again tomorrow, and there is
 * no setting for it because a setting would be the product asking the learner
 * to design their own practice.
 *
 * BUT EIGHT CARDS IS TWENTY SECONDS. A card is a word, turned over — it is by
 * some distance the fastest thing here, which is the entire reason anybody
 * reaches for cards. Ending a card run after eight is the same mistake as
 * putting a text field in a tapping drill: the length was chosen for a
 * different exercise and then applied to this one. Twenty cards is about two
 * minutes, which is the same SITTING measured properly.
 *
 * The number follows from the mode the learner already chose. Since
 * 2026-12-15 (L07) the learner may also say short or long in the profile
 * (`profile/preferences.ts`): the mode's size, scaled; absent, as before.
 */
export const CARD_SESSION_SIZE = 20;

export function sessionSize(mode: Mode, length?: SessionLength): number {
  return sizedFor(mode === "card" ? CARD_SESSION_SIZE : SESSION_SIZE, length);
}

/**
 * The drills a course can fill, with how many questions a sitting of each
 * would draw from.
 *
 * All four drills were offered in every course, and in Swiss Italian every one
 * of them opened «There are no questions for this yet» (forms and sounds in
 * Swiss French, three of four in Romansh; played at 390px, 2026-12-17). Counted
 * the way the sitting draws them (`itemsFor`, mixed practice), so a drill on
 * offer is a drill with questions.
 */
export function offeredDrills(poolOf: (scope: Scope) => readonly PracticeItem[]): { id: (typeof DRILL_SKILLS)[number]; count: number }[] {
  return DRILL_SKILLS.map((id) => ({ id, count: itemsFor(poolOf({ kind: "skill", id }), "mixed", "practice").length })).filter((drill) => drill.count > 0);
}
