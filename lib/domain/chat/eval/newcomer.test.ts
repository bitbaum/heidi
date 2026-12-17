import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreCase, tally } from "./newcomer.ts";
import { NEWCOMER_CASES } from "../../../variety/packs/gsw-zh-chat-eval.ts";
import { VARIETY } from "../../../variety/active.ts";
import { SITUATIONS } from "../../../situations/active.ts";
import type { Answer } from "../types.ts";

const course = SITUATIONS.flatMap((p) => p.situations).flatMap((s) => s.phrases.map((x) => x.target));
const late = NEWCOMER_CASES.find((c) => c.id === "late-colleague")!;

/** The live answer of 2026-12-17, as it reached the page. */
const live: Answer = {
  mode: "produce",
  text: "Ich bi z'spöt, ich bi zehn Minute spöter.",
  dialect: "Ich bi z spöt, ich bi zäh Minute spööter.",
  dialectClean: true,
  dialectFlags: [],
  glosses: [{ form: "z'spöt", standard: "zu spät", english: "", rule: "" }],
  suggestions: [{ label: "formal", text: "Ich bin zu spät, ich bin zehn Minuten später.", english: "", variety: "bridge", clean: true, flags: [] }],
  explainedIn: "gsw",
  model: "m",
};

test("the live answer fails what it got wrong: unchecked lines, house spelling, preferred forms, meaning, standard", () => {
  const s = scoreCase(late, live, VARIETY, course);
  assert.equal(s.answered, "pass");
  assert.equal(s.checked, "fail");
  assert.equal(s.house, "fail");
  assert.equal(s.preferred, "fail");
  assert.equal(s.standard, "fail");
  assert.ok(s.notes.some((n) => n.includes("second version")));
});

test("a good answer passes every property", () => {
  const good: Answer = {
    mode: "produce",
    text: "Für en Kolleg passt das guet.",
    dialect: "Sorry, ich chume zäh Minute spööter.",
    dialectClean: true,
    dialectFlags: [],
    glosses: [],
    suggestions: [{ label: "formal", text: "Entschuldigung, ich komme zehn Minuten später.", english: "", variety: "bridge", clean: true, flags: [] }],
    explainedIn: "gsw",
    model: "m",
  };
  const s = scoreCase(late, good, VARIETY, course);
  for (const p of ["answered", "checked", "house", "preferred", "meaning", "standard"] as const) assert.equal(s[p], "pass", `${p}: ${s.notes.join("; ")}`);
});

test("no answer fails «answered» and judges nothing else", () => {
  const s = scoreCase(late, null, VARIETY, course);
  assert.equal(s.answered, "fail");
  assert.equal(s.house, "n/a");
  assert.deepEqual(tally([s]).house, { pass: 0, of: 0 });
});

test("a beginner's case expects the explanation in their language, and the label to say so", () => {
  const beginner = NEWCOMER_CASES.find((c) => c.hears === "little")!;
  const inVariety = scoreCase(beginner, { ...live, text: "Das seisch eme Kolleg." }, VARIETY, course);
  assert.equal(inVariety.label, "fail");
  const inEnglish = scoreCase(beginner, { ...live, text: "This is what you tell a colleague when you are late.", explainedIn: "en" }, VARIETY, course);
  assert.equal(inEnglish.label, "pass");
});

test("every case has an id of its own and something to score", () => {
  const ids = NEWCOMER_CASES.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(NEWCOMER_CASES.length >= 25);
  for (const c of NEWCOMER_CASES) assert.ok(Object.keys(c.expect).length > 0, c.id);
});

test("the eval is never run by CI or on a schedule: no workflow names its script", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const dir = new URL("../../../../.github/workflows/", import.meta.url);
  for (const file of readdirSync(dir)) assert.doesNotMatch(readFileSync(new URL(file, dir), "utf8"), /chat-quality|chat:quality/, file);
});
