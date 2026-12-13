import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { answerOf } from "../play/questions.ts";
import { subjectOf } from "../practice/subject.ts";
import { ASKED_ITEMS, CHECKS, PACK_ITEMS } from "../practice/published.ts";
import { askedAlone, meetsAlone } from "../questions/bank.ts";
import { SITUATIONS } from "../../situations/active.ts";
import { RUN_SCENES } from "../situations/scenes.ts";
import { CHECK_SIZE, checkForms, FORMS, MAX_PER_KIND, markCheck } from "./forms.ts";
import { checksOf, saveCheck } from "./store.ts";

const care = CHECKS.get("care");

test("the care sector has a check: two forms of ten, matched kind by kind", () => {
  assert.ok(care, "the pilot sector must have a check");
  assert.equal(care.before.length, CHECK_SIZE);
  assert.equal(care.after.length, CHECK_SIZE);
  assert.deepEqual(care.before.map((i) => i.kind), care.after.map((i) => i.kind), "form B asks the same kinds in the same order");
  for (const form of FORMS) {
    const kinds = new Map<string, number>();
    for (const item of care[form]) kinds.set(item.kind, (kinds.get(item.kind) ?? 0) + 1);
    assert.ok([...kinds.values()].every((n) => n <= MAX_PER_KIND), `${form}: no kind more than ${MAX_PER_KIND} times`);
    assert.ok(kinds.size >= 3, `${form}: words, forms and meaning: all three kinds of question`);
  }
});

test("no line is asked twice across both forms, and none of the check is asked in practice or play", () => {
  for (const forms of CHECKS.values()) {
    const all = [...forms.before, ...forms.after];
    assert.equal(new Set(all.map(subjectOf)).size, all.length);
    const asked = new Set(ASKED_ITEMS.map((i) => i.id));
    for (const item of all) assert.ok(!asked.has(item.id), `${item.id} is held out`);
    // …but its line is still practised by other questions, which is what the check measures.
    const practised = new Set(ASKED_ITEMS.map(subjectOf));
    assert.ok(all.filter((i) => practised.has(subjectOf(i))).length >= all.length / 2, "most check lines are practised in other ways");
  }
});

test("holding the check out costs the guided runs nothing: no claim with «mir» or «si», no line's last question", () => {
  const held = new Set([...CHECKS.values()].flatMap((f) => [...f.before, ...f.after]).map((i) => i.id));
  for (const scene of RUN_SCENES)
    for (const entry of scene.follow) {
      assert.ok(entry.items.length > 0, `${scene.id} ${entry.line}: still asked`);
      for (const item of entry.items) assert.ok(!held.has(item.id), `${item.id} is in a guided run`);
    }
  for (const id of held) if (id.startsWith("verify:")) {
    const item = PACK_ITEMS.find((i) => i.id === id)!;
    assert.ok(item.kind === "verify" && !/\b(mir|si)\b/i.test(item.said), `${id} carries a word of two senses`);
  }
});

test("the same bank gives the same forms, laid out the same way, in whatever order it arrives", () => {
  const scenes = new Set(SITUATIONS.find((d) => d.id === "care")!.situations.map((s) => s.id));
  const bank = PACK_ITEMS.filter((i) => meetsAlone(i) && askedAlone(i));
  const once = checkForms(bank, scenes);
  const twice = checkForms([...bank].reverse(), scenes);
  assert.ok(once && twice);
  for (const form of FORMS) {
    assert.deepEqual(twice[form].map((i) => i.id), once[form].map((i) => i.id));
    assert.deepEqual(twice[form].map(answerOf), once[form].map(answerOf));
  }
  assert.equal(checkForms(bank, new Set()), null, "no scenes, no check");
});

test("a sector that can only ask one kind has no check, rather than ten true-or-false questions", () => {
  const verifyOnly = PACK_ITEMS.filter((i) => i.kind === "verify");
  const scenes = new Set(verifyOnly.flatMap((i) => (i.source.kind === "situation" ? [i.source.scene] : [])));
  assert.equal(checkForms(verifyOnly, scenes), null);
});

test("marking: the key decides, a missing or impossible tap is wrong, the total is the whole form", () => {
  const form = care!.before;
  const perfect = form.map(answerOf);
  assert.deepEqual(markCheck(form, perfect), { right: CHECK_SIZE, total: CHECK_SIZE, correct: form.map(() => true) });
  const none = markCheck(form, []);
  assert.equal(none.right, 0);
  assert.equal(none.total, CHECK_SIZE);
  assert.equal(markCheck(form, form.map(() => 99)).right, 0);
  assert.equal(markCheck(form, ["0", ...perfect.slice(1)]).right, CHECK_SIZE - 1, "a string is not a tap");
});

test("the first sitting of each form is the one that counts", async () => {
  const db = new PGlite();
  const dir = new URL("../../../drizzle/", import.meta.url);
  for (const file of readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
    for (const statement of readFileSync(new URL(file, dir), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await db.exec(statement);
  }
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const day = (n: number) => new Date(Date.UTC(2026, 11, 1 + n));
  await saveCheck(run, { actorId: "a", course: "gsw-zh", domain: "care", form: "before", score: 4, total: 10 }, day(0));
  await saveCheck(run, { actorId: "a", course: "gsw-zh", domain: "care", form: "before", score: 9, total: 10 }, day(1));
  await saveCheck(run, { actorId: "a", course: "gsw-zh", domain: "care", form: "after", score: 8, total: 10 }, day(28));
  await saveCheck(run, { actorId: "b", course: "gsw-zh", domain: "care", form: "before", score: 6, total: 10 }, day(0));
  await saveCheck(run, { actorId: "c", course: "other", domain: "care", form: "before", score: 1, total: 10 }, day(0));
  const all = await checksOf(run, "gsw-zh", ["a", "b", "c"], "care");
  assert.deepEqual(all.get("a")!.map((s) => [s.form, s.score]).sort(), [["after", 8], ["before", 4]]);
  assert.deepEqual(all.get("b")!.map((s) => s.score), [6]);
  assert.equal(all.has("c"), false, "another course's check is not this one's");
  assert.equal((await checksOf(run, "gsw-zh", [])).size, 0);
  await db.close();
});
