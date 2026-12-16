import { test } from "node:test";
import assert from "node:assert/strict";
import { LISTENING } from "../practice/published.ts";
import { RUN_SCENES } from "../situations/scenes.ts";
import { failures } from "../questions/standard.ts";
import { LISTENING_MIN, LISTEN_SETS, listeningLineKeys, markListening, recordingNeeds, setFor, voicedSet } from "./listening.ts";
import { sceneById } from "../../situations/display.ts";

/**
 * The listening check (`listening.ts`): heard care lines, three meanings
 * each, two parallel sets, and nothing that is not a real voice.
 */
const care = LISTENING.get("care");

test("care has a listening check of two parallel sets", () => {
  assert.ok(care, "no listening check for care");
  assert.equal(care.A.length, care.B.length);
  assert.ok(care.A.length >= LISTENING_MIN, `${care.A.length} lines a set`);
  const lines = [...care.A, ...care.B].map((i) => `${i.scene}:${i.line}`);
  assert.equal(new Set(lines).size, lines.length, "a line in both sets, or twice");
});

test("each question: three or four options, the line's own meaning is the key, and the options alone give nothing away", () => {
  for (const set of LISTEN_SETS)
    for (const item of care![set]) {
      // Two turns of one word, or (four) one turn, another, and both (`missSets`).
      assert.ok([3, 4].includes(item.options.length), item.id);
      assert.equal(new Set(item.options).size, item.options.length, item.id);
      const scene = sceneById(item.scene)!;
      assert.equal(item.options[item.answer], scene.phrases[item.line]!.bridge, item.id);
      assert.equal(scene.phrases[item.line]!.target, item.said, item.id);
      assert.equal(scene.phrases[item.line]!.direction, "hear", `${item.id}: a line the learner says is not a listening question`);
      assert.deepEqual(failures({ prompt: "", options: item.options, answer: item.answer }), [], item.id);
    }
});

test("no option is right by «da» alone: misses that only move hier and dort are left out", () => {
  const place = /\b(hier|dort|da)\b/gi;
  for (const set of LISTEN_SETS)
    for (const item of care![set]) {
      const key = item.options[item.answer]!.replace(place, "_");
      for (const [i, option] of item.options.entries()) if (i !== item.answer) assert.notEqual(option.replace(place, "_"), key, `${item.id}: «${option}»`);
    }
});

test("their meaning question is asked nowhere else: no guided run offers it", () => {
  const held = listeningLineKeys(LISTENING.values());
  for (const scene of RUN_SCENES)
    for (const entry of scene.follow) assert.ok(!(held.has(`${scene.id}:${entry.line}`) && entry.pick), `${scene.id}:${entry.line} still asked in a run`);
});

test("half a group hears A first and half B; after is always the other set", () => {
  let a = 0;
  for (let i = 0; i < 1000; i++) {
    const id = `actor-${i}`;
    const before = setFor(id, "before");
    assert.notEqual(before, setFor(id, "after"));
    if (before === "A") a++;
  }
  assert.ok(a > 430 && a < 570, `${a} of 1000 heard A first`);
});

test("a set is heard only when every line has a recording; otherwise it says which are missing", () => {
  const set = care!.A;
  const all = set.map((item, i) => ({ id: `rec-${i}`, scene: item.scene, line: item.line }));
  const ready = voicedSet(set, all);
  assert.ok(ready.ready);
  if (ready.ready) assert.deepEqual(ready.audio, all.map((v) => v.id));
  const one = voicedSet(set, all.slice(1));
  assert.ok(!one.ready);
  if (!one.ready) assert.deepEqual(one.missing.map((m) => m.id), [set[0]!.id]);
  assert.equal(recordingNeeds(care!).length, care!.A.length * 2);
});

test("marking: a missing or impossible pick is wrong, so the score is out of the whole set", () => {
  const set = care!.A;
  const all = markListening(set, set.map((item) => item.answer));
  assert.equal(all.right, set.length);
  const none = markListening(set, []);
  assert.equal(none.right, 0);
  assert.equal(none.total, set.length);
  assert.equal(markListening(set, ["0", 99]).right, 0);
});
