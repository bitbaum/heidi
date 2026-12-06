import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RECEPTIVE_IN_TEN, idsOfWord, ladderItemsOf, receptiveToday, rungOf, wantedFor, wayFor, withLadder } from "./ladder.ts";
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
  assert.match(card, /data-difficulty=\{tier\}/, "every question card carries its level");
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
