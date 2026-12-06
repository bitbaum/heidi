import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { createCourseStore, type KeyValue } from "../../browser/course-store.ts";
import { DEFAULT_COURSE } from "../../course/registry.ts";
import { recallItems } from "../practice/kinds/recall.ts";
import { planMerge } from "../progress/merge.ts";
import { add, decode } from "./collection.ts";
import { fileCorrections, fileInto, isFiled } from "./corrections.ts";
import { due, grade } from "./review.ts";
import { EMPTY, type SavedCollection } from "./types.ts";

/**
 * A mistake Heidi corrected in conversation is in the review AT ONCE (QA,
 * 2026-12-06: the page said «trinkt → «trinke» · in your review» and the
 * review held no such entry). The whole write path, from the correction to
 * what the review and a sitting read, and what a sync then does with it.
 */

const NOW = "2026-12-06T07:23:00.000Z";
const FIX = { said: "Ich ha hüt en Kafi trinkt", better: "trunke", means: "getrunken" };

/** The browser's own store, over a map instead of `localStorage`. */
function browserStore() {
  const map = new Map<string, string>();
  const storage: KeyValue = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: (k) => void map.delete(k) };
  return { store: createCourseStore("saved", decode, DEFAULT_COURSE, () => storage), map };
}

describe("a correction, filed", () => {
  test("the store holds the word right after the correction, with what the learner wrote", () => {
    const { store, map } = browserStore();
    assert.equal(fileInto(store, [FIX], NOW), true);
    const words = store.read()?.words ?? [];
    assert.deepEqual(words, [{ target: "trunke", bridge: "getrunken", savedAt: NOW, context: "Ich ha hüt en Kafi trinkt" }]);
    // Written through to storage, not held in memory: a second store over the same storage reads it.
    const again = createCourseStore("saved", decode, DEFAULT_COURSE, () => ({ getItem: (k) => map.get(k) ?? null, setItem: () => {}, removeItem: () => {} }));
    assert.equal(isFiled(again.read(), FIX), true);
  });

  test("it is due now: in the review queue and in a sitting's own questions", () => {
    const { store } = browserStore();
    fileInto(store, [FIX], NOW);
    const words = store.read()!.words;
    assert.deepEqual(due(words, new Date(NOW)).map((w) => w.target), ["trunke"]);
    const [item] = recallItems(words);
    assert.equal(item?.id, "recall:trunke");
    assert.equal(item?.prompt, "trunke");
    assert.equal(item?.answer, "getrunken");
  });

  test("both fixes of one answer are filed, newest first, in one write", () => {
    const { store } = browserStore();
    let writes = 0;
    const counted = { read: () => store.read(), write: (v: SavedCollection) => (writes++, store.write(v)) };
    fileInto(counted, [FIX, { said: "Ich gehe", better: "Ich gang", means: "Ich gehe" }], NOW);
    assert.equal(writes, 1);
    assert.deepEqual(store.read()!.words.map((w) => w.target).sort(), ["Ich gang", "trunke"]);
  });

  test("a word already kept and not due comes back due, from the first step, and stays one entry", () => {
    const { store } = browserStore();
    const kept = grade({ target: "Trunke", bridge: "getrunken (Partizip)", savedAt: "2026-11-01T00:00:00.000Z", examples: ["Ich ha en Kafi trunke."] }, true, new Date("2026-12-05T00:00:00.000Z"));
    store.write({ version: 1, words: [kept] });
    assert.deepEqual(due(store.read()!.words, new Date(NOW)), [], "not due before the mistake");
    assert.equal(fileInto(store, [FIX], NOW), true);
    const words = store.read()!.words;
    assert.equal(words.length, 1);
    assert.equal(words[0]!.dueAt, undefined);
    assert.equal(words[0]!.step, undefined);
    // The learner's own entry is kept: their meaning, their date, their examples.
    assert.equal(words[0]!.bridge, "getrunken (Partizip)");
    assert.equal(words[0]!.savedAt, "2026-11-01T00:00:00.000Z");
    assert.deepEqual(words[0]!.examples, ["Ich ha en Kafi trunke."]);
    assert.deepEqual(due(words, new Date(NOW)).map((w) => w.target), ["Trunke"]);
  });

  test("filing the same fix again changes nothing and writes nothing", () => {
    const { store } = browserStore();
    fileInto(store, [FIX], NOW);
    const before = store.read();
    assert.equal(fileInto(store, [FIX], "2026-12-07T00:00:00.000Z"), false);
    assert.equal(store.read(), before);
    assert.equal(fileCorrections(before!, [FIX], NOW), before);
    assert.equal(fileInto(store, [], NOW), false);
  });

  test("a fix too long to be a word to keep is not filed, and is not called filed", () => {
    const long = { said: "x", better: "Ich ha hüt am Morge en Kafi trunke und bi dänn mit em Tram i d Stadt gfahre, wil ich ha müesse go schaffe", means: "y" };
    const { store } = browserStore();
    assert.equal(fileInto(store, [long], NOW), false);
    assert.equal(isFiled(store.read(), long), false);
    assert.equal(isFiled(null, FIX), false);
  });

  test("the list keeps what was there", () => {
    const start = add(EMPTY, { target: "Znüni", bridge: "Zwischenmahlzeit", savedAt: "2026-11-01T00:00:00.000Z" });
    const next = fileCorrections(start, [FIX], NOW);
    assert.deepEqual(next.words.map((w) => w.target), ["trunke", "Znüni"]);
  });
});

describe("the synced record", () => {
  const filed = fileCorrections(EMPTY, [FIX], NOW);
  const older = { version: 1, words: [{ target: "Znüni", bridge: "Zwischenmahlzeit", savedAt: "2026-11-01T00:00:00.000Z" }] };
  const local = { focus: null, bridge: null, difficulty: null, profile: null };

  test("a pull after the correction does not replace the list with another device's older one", () => {
    // The runner stamps `savedChangedAt` when the list changes; the other device pushed before that.
    const plan = planMerge([{ device: "other", values: { saved: older }, updatedAt: { saved: "2026-12-06T07:00:00.000Z" } }], { ...local, savedChangedAt: NOW });
    assert.equal(plan.saved, null);
  });

  test("what this device pushes is the list with the correction in it, readable by another device", () => {
    const pushed = JSON.parse(JSON.stringify(filed));
    const plan = planMerge([{ device: "this", values: { saved: pushed }, updatedAt: { saved: "2026-12-06T07:23:01.000Z" } }], { ...local, savedChangedAt: null });
    assert.deepEqual(plan.saved?.words.map((w) => w.target), ["trunke"]);
    assert.deepEqual(due(plan.saved!.words, new Date(NOW)).map((w) => w.target), ["trunke"]);
  });
});
