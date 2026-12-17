import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RECEPTIVE_IN_TEN, cardWordOfId, idsOfWord, ladderItemsOf, receptiveToday, rungOf, seatedWith, wantedFor, wayFor, withLadder } from "./ladder.ts";
import { ASKED_ITEMS, SAY_ITEMS } from "./published.ts";
import { subjectOf } from "./subject.ts";
import { combineStats, decodeStats, tally, type ItemStat, type Stats } from "./stats.ts";
import type { PracticeItem } from "./types.ts";
import { fieldOf } from "./kinds/field.ts";
import { VARIETY } from "../../variety/active.ts";
import { difficultyOf } from "../mastery/difficulty.ts";
import { masteryOf, planOf } from "../mastery/mastery.ts";
import { sceneSubject } from "../mastery/subjects.ts";
import { EMPTY_MODEL } from "./model.ts";
import { NO_MEMORY } from "./memory.ts";
import { itemsFor } from "./mode.ts";
import { sittingPool } from "./pool.ts";
import { seeded } from "./random.ts";
import { recordAnswer, type Ledger } from "./record.ts";
import { ALL as EVERYTHING } from "./scope.ts";
import { planSession, restingRule } from "./session.ts";
import { withMissed } from "./sitting-run.ts";
import { knownToday } from "./today.ts";

/**
 * G, 2026-12-06: "what is that thing on top that says choose, build it,
 * write? I don't understand … there should be a possibility to choose the
 * right words and construct the sentence from those words … which direction
 * is more useful … It would also be nice if it showed the difficulty of each
 * question." Heidi picks the way from the record (`ladder.ts`); no screen
 * draws a switch.
 */

const stat = (right: number, lastWrong = false, built = 0): ItemStat => ({ seen: right + (lastWrong ? 1 : 0), right, typed: 0, ms: 0, at: 100, ...(lastWrong ? { wrong: 100 } : {}), ...(built ? { built } : {}) });
const ALL = [...ASKED_ITEMS, ...SAY_ITEMS];
const BY_ID = new Map(ALL.map((i) => [i.id, i]));

/** A word the bank asks all three ways: its meaning, the productive choice and its sentence. */
const WORD = ["finke", "perron", "gipfeli", "schaffe"].find((w) => Object.values(idsOfWord(w)).every((id) => BY_ID.has(id)))!;

test("the rungs: one right answer to produce, two to build, four to write; a miss steps down one", () => {
  assert.equal(rungOf(undefined), 0);
  assert.equal(rungOf(stat(1)), 1);
  assert.equal(rungOf(stat(2)), 2);
  assert.equal(rungOf(stat(3)), 2);
  // Four right is not enough: the sentence has to have been built once (or typed before).
  assert.equal(rungOf(stat(4)), 2);
  assert.equal(rungOf(stat(9)), 2);
  assert.equal(rungOf(stat(4, false, 1)), 3);
  assert.equal(rungOf({ ...stat(4), typed: 1 }), 3, "a learner already writing is not sent back to tiles");
  assert.equal(rungOf(stat(4, true, 1)), 2);
  assert.equal(rungOf(stat(0, true)), 0);
});

test("a new word starts receptive, then moves to producing it: choose the Zurich word, tiles, type", () => {
  assert.ok(WORD, "a word with all three questions");
  const ids = idsOfWord(WORD);
  const day = 20000;
  assert.equal((BY_ID.get(ids.meaning) as { optionsIn?: string }).optionsIn, "bridge", "rung 0 shows the Zurich word and asks its meaning");
  assert.equal(wantedFor(WORD, 0, BY_ID, day), ids.meaning);
  assert.equal(wantedFor(WORD, 1, BY_ID, day), ids.say);
  assert.equal((BY_ID.get(ids.say) as { optionsIn?: string }).optionsIn, "target", "rung 1 shows the meaning and asks the Zurich word");
  assert.equal(wantedFor(WORD, 2, BY_ID, day), ids.write);
  const write = BY_ID.get(ids.write)!;
  assert.equal(wayFor(write, { [subjectOf(write)]: stat(2) }), "tap", "built from tiles");
  assert.equal(wayFor(write, { [subjectOf(write)]: stat(4) }), "tap", "four right by choosing: still tiles");
  assert.equal(wayFor(write, { [subjectOf(write)]: stat(4, false, 1) }), "type", "then typed");
});

/**
 * QA, 2026-12-06, on «Gipfeli»: recognise, choose, then the sentence typed
 * (Hard) with the tiles never shown. One word walked through right answers,
 * the way a sitting does it: the ladder names the question (`wantedFor`) and
 * the way (`wayFor`), the answer is recorded with its way (`tally`).
 */
test("a word walked through right answers: recognise, choose, tiles, type, and the tiles are never skipped", () => {
  const ids = idsOfWord(WORD);
  // A day on which the known word is asked productively (three days in ten it is its meaning again).
  const day = Array.from({ length: 30 }, (_, d) => 20000 + d).find((d) => !receptiveToday(WORD, d))!;
  const now = new Date("2026-12-06T08:00:00.000Z");
  const subject = subjectOf(BY_ID.get(ids.write)!);
  const step = (stats: Stats) => {
    const id = wantedFor(WORD, rungOf(stats[subject]), BY_ID, day)!;
    const item = BY_ID.get(id)!;
    const way = wayFor(item, stats);
    const mode = id === ids.meaning ? "recognise" : id === ids.say ? "choose" : way === "tap" ? "tiles" : "type";
    const answered = way === "tap" || way === "type" ? way : "choose";
    return { mode, next: tally(stats, subject, { outcome: "right", mode: answered }, now) };
  };

  let stats: Stats = {};
  const order: string[] = [];
  for (let i = 0; i < 6 && order.at(-1) !== "type"; i++) {
    const { mode, next } = step(stats);
    order.push(mode);
    stats = next;
  }
  assert.deepEqual([...new Set(order)], ["recognise", "choose", "tiles", "type"]);
  assert.ok(order.indexOf("tiles") < order.indexOf("type"));

  // The way QA got there: every right answer given by CHOOSING (the word's
  // other questions share its record). However many, the sentence is tiles.
  let chosen: Stats = {};
  for (let i = 0; i < 8; i++) chosen = tally(chosen, subject, { outcome: "right", mode: "choose" }, now);
  assert.equal(chosen[subject]!.right, 8);
  assert.equal(step(chosen).mode, "tiles");
  // Built right once: now it is typed.
  assert.equal(step(step(chosen).next).mode, "type");
  // Built wrong does not count as built.
  const missed = tally(chosen, subject, { outcome: "wrong", mode: "tap" }, now);
  assert.equal(step(tally(missed, subject, { outcome: "right", mode: "choose" }, new Date(now.getTime() + 60_000))).mode, "tiles");
});

test("a sentence of a situation is built from tiles before it is typed, whatever else earned its right answers", () => {
  const line = ALL.find((i) => i.kind === "translate" && i.source.kind === "situation" && i.source.line !== undefined)!;
  assert.ok(line, "a situation's sentence");
  const subject = subjectOf(line);
  const now = new Date("2026-12-06T08:00:00.000Z");
  let stats: Stats = {};
  for (let i = 0; i < 5; i++) stats = tally(stats, subject, { outcome: "right", mode: "choose" }, now);
  assert.equal(wayFor(line, stats), "tap");
  stats = tally(stats, subject, { outcome: "right", mode: "tap" }, now);
  assert.equal(stats[subject]!.built, 1);
  assert.equal(wayFor(line, stats), "type");
});

test("the built count survives storage and the merge of two devices", () => {
  const now = new Date("2026-12-06T08:00:00.000Z");
  const one = tally({}, "word:x", { outcome: "right", mode: "tap" }, now);
  assert.deepEqual(decodeStats(JSON.stringify(one)), one);
  assert.equal(combineStats([one, one])["word:x"]!.built, 2);
  assert.equal(decodeStats(JSON.stringify({ "word:x": { seen: 1, right: 1, typed: 0, ms: 0, at: 1 } }))!["word:x"]!.built, undefined);
});

test("once known, about 70 in 100 questions are productive and 30 receptive, stable per word and day", () => {
  let receptive = 0;
  let n = 0;
  for (const item of ASKED_ITEMS) {
    if (!item.id.startsWith("meaning:")) continue;
    for (let day = 20000; day < 20030; day++) {
      n += 1;
      if (receptiveToday(item.id, day)) receptive += 1;
    }
  }
  const share = receptive / n;
  assert.ok(Math.abs(share - RECEPTIVE_IN_TEN / 10) < 0.05, `receptive share ${share.toFixed(2)}`);
  assert.equal(receptiveToday(WORD, 20001), receptiveToday(WORD, 20001));
});

test("the ladder swaps only the questions ahead, keeps the length, and seats nothing twice", () => {
  const ids = idsOfWord(WORD);
  const meaning = BY_ID.get(ids.meaning)!;
  const other = ASKED_ITEMS.find((i) => i.kind === "article")!;
  const session = [other, meaning, meaning];
  const stats: Stats = { [subjectOf(meaning)]: stat(2) };
  const out = withLadder(session, 1, stats, BY_ID, new Date(Date.UTC(2026, 11, 6)));
  assert.equal(out.length, 3);
  assert.equal(out[0], other);
  assert.equal(out[1]!.id, ids.write, "a word with two right answers is built from tiles");
  assert.equal(out[2]!.id, ids.meaning, "the same question is not seated twice");
  assert.deepEqual(withLadder(session, 3, stats, BY_ID, new Date()), session, "nothing behind `from` moves");
});

test("the sitting is sent every word's other questions, the productive choices included", () => {
  const meaning = BY_ID.get(idsOfWord(WORD).meaning)!;
  const sent = ladderItemsOf([meaning], ALL).map((i) => i.id).sort();
  assert.deepEqual(sent, [idsOfWord(WORD).say, idsOfWord(WORD).write].sort());
});

test("every productive choice offers Zurich words of the same field of meaning, never one found by its spelling alone", () => {
  // 40 since the fields were split into tight sub-fields (2026-12-06): from
  // German the options are Zurich words, and a sub-field with fewer than four
  // course words («Säckli», the only container) has no fair productive
  // choice. Its word goes on to tiles and typing instead.
  assert.ok(SAY_ITEMS.length >= 35, `${SAY_ITEMS.length} productive choices`);
  const formsOf = new Map((VARIETY.vocabulary ?? []).flatMap((v) => [[v.target, v.target] as const, ...(v.forms ?? []).map((f) => [f.target, v.target] as const)]));
  for (const item of SAY_ITEMS as PracticeItem[]) {
    if (item.kind !== "meaning") continue;
    const word = item.source.kind === "word" ? item.source.word : "";
    assert.equal(item.optionsIn, "target");
    for (const option of item.options) assert.equal(fieldOf(VARIETY, formsOf.get(option) ?? ""), fieldOf(VARIETY, word), `${item.id}: «${option}»`);
  }
});

test("the ladder climbs the difficulty: choosing never Hard, tiles Medium, a typed sentence Hard", () => {
  const ids = idsOfWord(WORD);
  const write = BY_ID.get(ids.write)!;
  assert.notEqual(difficultyOf(BY_ID.get(ids.meaning)!, "choose"), "hard", "choosing is never Hard");
  assert.equal(difficultyOf(write, "tap"), "medium");
  assert.equal(difficultyOf(write, "type"), "hard");
});

test("no screen draws a way-of-answering switch any more", () => {
  for (const file of [
    "app/[locale]/_components/practice/practice-session.tsx",
    "app/[locale]/_components/exercises/translate.tsx",
    "app/[locale]/_components/exercises/conjugation.tsx",
    "app/[locale]/_components/situations/run/situation-run.tsx",
  ]) {
    const source = readFileSync(new URL(`../../../${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /HowToggle|HabitSwitch|t\.conjugate\[option\]/, file);
  }
  const card = readFileSync(new URL("../../../app/[locale]/_components/exercises/question-card.tsx", import.meta.url), "utf8");
  // The level badge left the card on 2026-12-16 (owner: «what's that medium word?»).
  assert.doesNotMatch(card, /data-difficulty=/, "no question card claims a level");
});

test("mastery: an Easy right answer counts towards Easy only; a word is known from Medium", () => {
  const plan = planOf(sceneSubject("apero"));
  const word = plan.words.find((w) => w.top === "hard")!;
  assert.ok(word, "a word of the scene can be asked at Hard");
  const base = { model: { ...EMPTY_MODEL, words: { [word.target]: { asked: 6, missed: 0 } } }, memory: NO_MEMORY, now: new Date(Date.UTC(2026, 11, 6)) };
  const easy = masteryOf(plan, { ...base, evidence: { [`words:${word.target}`]: { top: { meaning: 0 }, days: [] } } });
  const medium = masteryOf(plan, { ...base, evidence: { [`words:${word.target}`]: { top: { translate: 1 }, days: [] } } });
  assert.equal(easy.words.known, 0, "recognised six times among four options is not known");
  assert.equal(medium.words.known, 1);
  assert.equal(medium.words.stable, 0, "steady needs the word's hardest level too");
});

/**
 * THE LIVE SITTING, WITHOUT A BROWSER (QA, 2026-12-06, after the fix above
 * was live: "the ladder never reaches tiles"). The walk above asks the ladder
 * which question it wants; a sitting does not. A sitting asks the PLANNER
 * (`planSession`), and the planner seats whichever of a word's questions has
 * its day, which is nearly always one of its two flash cards. The ladder
 * looked at `meaning:`, `say:` and `translate:word:` ids only, so the card
 * stayed a card at every rung.
 *
 * So these sit real sittings the way `use-sitting.ts` does, with a fixed
 * clock and a seeded draw: the page's pool (`sittingPool`, `itemsFor`,
 * `ladderItemsOf`), the planner, `seatedWith`, the way read as each question
 * arrives (`wayFor`, as `practice-session.tsx` `Asked` does), the answer
 * written by the one writer (`recordAnswer`), a miss requeued (`withMissed`).
 */
const SITTING_ITEMS = itemsFor(sittingPool(EVERYTHING), "mixed", "practice");
const SITTING_POOL = new Map([...SITTING_ITEMS, ...ladderItemsOf(SITTING_ITEMS, ALL)].map((i) => [i.id, i]));
const START = new Date("2026-12-07T07:00:00.000Z");
const DAY = 86_400_000;

/** How the ladder would name what is on the screen. */
function shownAs(item: PracticeItem, stats: Stats): string {
  if (item.kind === "card") return "flash";
  if (item.kind === "translate") return wayFor(item, stats) === "type" ? "type" : "tiles";
  if (item.kind === "meaning") return item.optionsIn === "target" ? "choose" : "recognise";
  return item.kind;
}

type Seat = { day: number; item: PracticeItem; shown: string; rung: number };

/**
 * `days` sittings, one a day, every answer right except where `miss` says
 * otherwise. `cover` is what a sitting on named words passes (`?words=`).
 */
function sit({
  days,
  cover = [],
  miss,
  until,
  guard = true,
  onSeat,
}: {
  days: number;
  cover?: readonly string[];
  miss?: (seat: Seat) => boolean;
  until?: (seats: readonly Seat[]) => boolean;
  /** Pass the resting rule to the swap, as the page does (`use-sitting.ts`); off measures the old behaviour. */
  guard?: boolean;
  /** Told, before each sitting's first answer, what rested when it was seated. */
  onSeat?: (session: readonly PracticeItem[], resting: (item: PracticeItem) => boolean, planned: readonly PracticeItem[]) => void;
}): Seat[] {
  let ledger: Ledger = { history: [], model: EMPTY_MODEL, memory: NO_MEMORY, stats: {}, evidence: {} };
  const seats: Seat[] = [];
  for (let day = 0; day < days; day++) {
    let now = new Date(START.getTime() + day * DAY);
    const stats = () => ledger.stats ?? {};
    const plan = planSession({ model: ledger.model, memory: ledger.memory, items: SITTING_ITEMS, saved: [], now, seen: ledger.history, cover, random: seeded(day + 1), knownToday: knownToday(stats(), now) });
    const resting = restingRule({ memory: ledger.memory, seen: ledger.history, knownToday: knownToday(stats(), now), now, size: plan.items.length, pool: [...SITTING_POOL.values()] });
    let session = seatedWith(plan.items, false, stats(), SITTING_POOL, now, guard ? resting : undefined);
    onSeat?.(session, resting, plan.items);
    const answered: string[] = [];
    for (let at = 0; at < session.length; at++) {
      const item = session[at]!;
      const subject = subjectOf(item);
      const way = wayFor(item, stats());
      const seat: Seat = { day, item, shown: shownAs(item, stats()), rung: rungOf(stats()[subject]) };
      seats.push(seat);
      const outcome = miss?.(seat) ? "wrong" : "right";
      const siblings = subject.startsWith("item:") ? [] : SITTING_ITEMS.filter((i) => subjectOf(i) === subject);
      const mode = way === "tap" || way === "type" ? way : "choose";
      const written = recordAnswer(ledger, { item, outcome, first: !answered.includes(item.id), kind: "taught", how: { mode } }, now, siblings);
      ledger = { history: written.history ?? ledger.history, model: written.model ?? ledger.model, memory: written.memory ?? ledger.memory, stats: written.stats ?? ledger.stats, evidence: written.evidence ?? ledger.evidence };
      if (outcome === "wrong") session = withMissed(session, at, answered);
      answered.push(item.id);
      now = new Date(now.getTime() + 20_000);
    }
    if (until?.(seats)) break;
  }
  return seats;
}

/** A word the course asks every way, and no other way: its two cards, its meaning, the productive choice, its sentence. */
const CLIMBER = (() => {
  const forms = new Map<string, PracticeItem[]>();
  for (const item of SITTING_ITEMS) if (item.source.kind === "word") forms.set(item.source.word, [...(forms.get(item.source.word) ?? []), item]);
  for (const [word, list] of forms) {
    const key = list.map((i) => cardWordOfId(i.id)).find((k) => k !== null);
    if (!key) continue;
    const ids = idsOfWord(key);
    const ladder = new Set([ids.meaning, ids.write, `card:see:${key}`, `card:say:${key}`]);
    if (list.length === ladder.size && list.every((i) => ladder.has(i.id)) && SITTING_POOL.has(ids.say)) return { word, key, ids };
  }
  return null;
})();

test("live: a word's flash card gives its seat to the question its rung wants, and stays where there is none", () => {
  assert.ok(CLIMBER, "a word with cards, a meaning, a productive choice and a sentence");
  const { ids, key } = CLIMBER;
  const card = SITTING_POOL.get(`card:see:${key}`)!;
  const subject = subjectOf(card);
  const now = new Date(START);
  const seated = (right: number, built = 0) => seatedWith([card], false, { [subject]: stat(right, false, built) }, SITTING_POOL, now)[0]!;
  // Never answered right: the card IS the first rung.
  assert.equal(seated(0).id, card.id);
  // One right answer: choose the Zurich word. Two: its sentence, from tiles. It was the card again, at every rung.
  assert.equal(seated(1).id, ids.say);
  assert.equal(seated(2).id, ids.write);
  assert.equal(wayFor(seated(2), { [subject]: stat(2) }), "tap");
  assert.equal(seated(9).id, ids.write, "nine right by cards and choices: still its tiles, not the card and not typed");
  assert.equal(wayFor(seated(9), { [subject]: stat(9) }), "tap");
  // A card run stays cards: the learner asked for them.
  assert.equal(seatedWith([card], true, { [subject]: stat(2) }, SITTING_POOL, now)[0]!.id, card.id);
  // A word with no productive question keeps its card: there is nothing higher to ask.
  const alone = SITTING_ITEMS.find((i) => {
    const word = cardWordOfId(i.id);
    return word !== null && !SITTING_POOL.has(idsOfWord(word).say) && !SITTING_POOL.has(idsOfWord(word).write);
  })!;
  assert.ok(alone, "a word asked by card only");
  assert.equal(seatedWith([alone], false, { [subjectOf(alone)]: stat(3) }, SITTING_POOL, now)[0]!.id, alone.id);
});

test("live: one word through real sittings goes flash, choose, tiles, type, and no rung is skipped", () => {
  assert.ok(CLIMBER);
  const subject = `word:${CLIMBER.word}`;
  const mine = (seats: readonly Seat[]) => seats.filter((s) => subjectOf(s.item) === subject);
  const seats = mine(sit({ days: 21, cover: [CLIMBER.word], until: (all) => mine(all).some((s) => s.shown === "type") }));
  const walk = seats.map((s) => `${s.shown}@${s.rung}`);
  const days = seats.map((s) => `d${s.day}:${s.shown}@${s.rung}`).join(" > ");
  // Rung 0 is the word shown: on its card, or with four meanings. Then each
  // PRODUCTIVE rung in turn; a due card or meaning may come back in between
  // as a review (measured 2026-12-16: flash d0 > choose d3 > tiles d6 >
  // flash d9 > type d10).
  assert.match(walk[0]!, /^(flash|recognise)@0$/);
  const climbs = walk.slice(1).filter((w) => !/^(flash|recognise)@/.test(w));
  assert.deepEqual(climbs, ["choose@1", "tiles@2", "type@3"], days);
  // Spaced, not daily: the word is never asked twice in one day, and it is typed within two weeks.
  assert.equal(new Set(seats.map((s) => s.day)).size, seats.length, days);
  assert.ok(seats.at(-1)!.day <= 14, days);
  assert.equal(seats.at(-1)!.item.id, CLIMBER.ids.write);
  assert.equal(difficultyOf(seats.at(-1)!.item, "type"), "hard", "and the typed sentence is the Hard one");
});

test("live: a miss on the tiles brings the tiles back, steps the word down a rung, and it is typed only after it was built", () => {
  assert.ok(CLIMBER);
  const subject = `word:${CLIMBER.word}`;
  const mine = (seats: readonly Seat[]) => seats.filter((s) => subjectOf(s.item) === subject);
  let missed = false;
  const seats = mine(
    sit({
      days: 40,
      cover: [CLIMBER.word],
      // The first time the tiles come: wrong.
      miss: (seat) => {
        if (missed || subjectOf(seat.item) !== subject || seat.shown !== "tiles") return false;
        missed = true;
        return true;
      },
      until: (all) => mine(all).some((s) => s.shown === "type"),
    }),
  );
  const walk = seats.map((s) => `${s.shown}@${s.rung}`);
  // Reviews of the card in between are allowed (measured 2026-12-16: d6 tiles
  // missed, d6 tiles again, d8 choose, d11 tiles, d14 flash, d17 type).
  const climbs = walk.slice(1).filter((w) => !/^(flash|recognise)@/.test(w));
  assert.deepEqual(
    climbs.slice(0, 3),
    [
      "choose@1",
      "tiles@2", // missed
      "tiles@1", // back in the same sitting, as tiles again: never typed, never left out
    ],
    walk.join(" > "),
  );
  // The next sitting meets the word one rung down. Which way it is shown at
  // rung 1 depends on the draw: the productive choice, or its card when the
  // choice is resting (`withLadder`) — measured both ways (2026-12-16:
  // choose@1; 2026-12-17, after the regional-word questions changed the
  // pool: flash@1). Either way it is built again before it is typed.
  const missedAt = walk.indexOf("tiles@1");
  assert.match(walk[missedAt + 1]!, /@1$/, walk.join(" > "));
  assert.deepEqual(climbs.slice(-2), ["tiles@2", "type@3"], walk.join(" > "));
  const tiles = seats.filter((s) => s.shown === "tiles");
  assert.equal(tiles[0]!.day, tiles[1]!.day, "the missed tiles come back before the sitting ends");
  assert.ok(seats.findIndex((s) => s.shown === "type") > seats.findLastIndex((s) => s.shown === "tiles"));
});

test("live: over thirty sittings of the whole course, no word that can be produced is asked by its card again once it was right", () => {
  const seats = sit({ days: 30 });
  assert.ok(seats.length >= 30 * 8);
  const day = (seat: Seat) => Math.floor((START.getTime() + seat.day * DAY) / DAY);
  const stuck = seats.filter((seat) => {
    const word = cardWordOfId(seat.item.id);
    if (word === null || seat.rung === 0) return false;
    const ids = idsOfWord(word);
    // Known, on a day its meaning is asked: the card asks that.
    const meaning = SITTING_POOL.get(ids.meaning);
    if (seat.rung === 3 && receptiveToday(word, day(seat)) && meaning?.kind === "meaning" && meaning.optionsIn !== "target") return false;
    const sameDay = seats.filter((other) => other.day === seat.day).map((other) => other.item.id);
    return [ids.say, ids.write].some((id) => SITTING_POOL.has(id) && !sameDay.includes(id));
  });
  assert.deepEqual(stuck.map((s) => `${s.item.id}@${s.rung}`), []);
  // And the tiles are met in ordinary use, not only on a sitting aimed at one word.
  const shown = new Set(seats.map((s) => s.shown));
  assert.ok(shown.has("flash") && shown.has("tiles"), [...shown].join(", "));
  // Nothing is typed that was not built first.
  for (const seat of seats.filter((s) => s.shown === "type")) {
    assert.ok(seats.some((s) => s.shown === "tiles" && subjectOf(s.item) === subjectOf(seat.item) && seats.indexOf(s) < seats.indexOf(seat)), seat.item.id);
  }
});

/**
 * The owner, 2026-12-16: «you keep showing me the same exercises». The planner
 * kept a resting question out; the ladder swap, run after it, put one back.
 * Two weeks of daily sittings, mostly right: no seat the swap fills may hold
 * a question that rested when it was seated (answered and not due, shown in
 * the last sittings, or right today). The count without the guard is printed
 * so the before and after are both on record.
 */
test("live: the ladder swap never seats a question that rests", () => {
  const count = (guard: boolean) => {
    let swappedIn = 0;
    let resting = 0;
    sit({
      days: 14,
      guard,
      miss: (seat) => (seat.day * 7 + seat.item.id.length) % 5 === 0,
      onSeat: (session, rests, planned) => {
        const planIds = new Set(planned.map((i) => i.id));
        for (const item of session) {
          if (planIds.has(item.id)) continue;
          swappedIn++;
          if (rests(item)) resting++;
        }
      },
    });
    return { swappedIn, resting };
  };
  const before = count(false);
  const after = count(true);
  console.log(`ladder swap, 14 days: without the guard ${before.resting} of ${before.swappedIn} swapped-in questions were resting; with it ${after.resting} of ${after.swappedIn}`);
  assert.equal(after.resting, 0);
});
