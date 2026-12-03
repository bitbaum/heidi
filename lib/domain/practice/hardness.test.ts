import { test } from "node:test";
import assert from "node:assert/strict";
import { byHardness, hardness } from "./hardness.ts";
import { PACK_ITEMS } from "./published.ts";
import { meaningItems } from "./kinds/question.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import type { QuestionItem, SpotItem, VerifyItem } from "./types.ts";

test("every published question has a hardness between 0 and 1", () => {
  for (const item of PACK_ITEMS) {
    const h = hardness(item);
    assert.ok(h >= 0 && h <= 1, `${item.id}: ${h}`);
  }
});

test("hardest first keeps every question", () => {
  const sorted = byHardness(PACK_ITEMS);
  assert.equal(sorted.length, PACK_ITEMS.length);
  assert.ok(hardness(sorted[0]!) >= hardness(sorted.at(-1)!));
});

test("a cognate asked from Zurich German («gah»: … gehen) rates easier than the same word asked from German", () => {
  // The easy direction is what the reading shelf still asks (`giveaways`);
  // practice asks a cognate from German (`meaningItems`).
  const easy = new Map(meaningItems(ZURICH_GERMAN, { giveaways: true }).map((item) => [item.focus, item]));
  const reverse = PACK_ITEMS.filter((item): item is QuestionItem => item.kind === "meaning" && item.optionsIn === "target");
  // Most cognates asked from German were answered by looks and are not asked
  // at all since the standard (2026-12-03, `questions/standard.ts`); the few
  // left still rate harder than the easy direction.
  // Since 2026-12-03 a word is asked from German only among words of its
  // group that look as much like the German (`reverseOf`): none in the
  // published course, so this compares the generator's own.
  const pool = reverse.length > 0 ? reverse : meaningItems(ZURICH_GERMAN).filter((item) => item.optionsIn === "target");
  assert.ok(pool.length >= 1, `${pool.length} asked from German`);
  let compared = 0;
  for (const item of pool) {
    const forward = easy.get(item.focus);
    if (!forward || forward.optionsIn !== "bridge") continue;
    compared += 1;
    const level = { ...forward.source, ...(item.source.level ? { level: item.source.level } : {}) };
    assert.ok(hardness({ ...forward, source: level }) < hardness(item), `${item.focus}: ${hardness(forward)} vs ${hardness(item)}`);
  }
  assert.ok(compared >= 1, `${compared} words compared`);
});

test("a false claim that is a near miss rates harder than one that is plainly another sentence", () => {
  const base = { id: "verify:x:0", kind: "verify" as const, marking: "objective" as const, said: "Törf ich mit ere go spaziere?", truth: "Darf ich mit ihr spazieren gehen?", correct: false, source: { kind: "situation" as const, scene: "x", line: 0, level: 2 as const } };
  const near: VerifyItem = { ...base, meaning: "Muss ich mit ihr spazieren gehen?" };
  const other: VerifyItem = { ...base, meaning: "Das Wetter ist schön." };
  assert.ok(hardness(near) > hardness(other));
});

test("«Find the German word»: a planted word close to its Zurich one rates harder than one far from it", () => {
  const source = { kind: "situation" as const, scene: "x", line: 0, level: 2 as const };
  const base = { kind: "spot" as const, marking: "objective" as const, answer: 1, line: "", bridge: "", source };
  const close: SpotItem = { ...base, id: "spot:x:0", words: ["Ich", "schon", "gsi"], right: "scho" };
  const far: SpotItem = { ...base, id: "spot:x:1", words: ["Häsch", "etwas", "gse?"], right: "öppis" };
  assert.ok(hardness(close) > hardness(far), `${hardness(close)} vs ${hardness(far)}`);
  const lone: SpotItem = { ...base, id: "spot:x:2", words: ["Mir", "machen", "zue."], right: "mached" };
  const hidden: SpotItem = { ...lone, id: "spot:x:3", words: ["Mir", "machen", "zue", "am", "Abend."] };
  assert.ok(hardness(lone) <= hardness(hidden));
});

test("producing rates harder than recognising at the same level", () => {
  const source = { kind: "word" as const, word: "x", group: "g", level: 2 as const };
  const build = { id: "b", kind: "build" as const, marking: "objective" as const, prompt: "", words: [], extra: [], answer: "", source };
  const card = { id: "c", kind: "card" as const, marking: "self" as const, prompt: "", answer: "", direction: "recognise" as const, order: 0, source };
  assert.ok(hardness(build) > hardness(card));
});
