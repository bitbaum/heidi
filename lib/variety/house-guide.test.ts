import { test } from "node:test";
import assert from "node:assert/strict";
import { conversePrompt, houseGuide, systemPrompt, translatePrompt } from "./prompt.ts";
import { purityProblems } from "./purity.ts";
import { VARIETY } from "./active.ts";
import { SITUATIONS } from "../situations/active.ts";

/**
 * The prompt used to say "Follow Heidi house spelling" and nothing more; live
 * answers then wrote forms the course writes otherwise (2026-12-17). The
 * guide names them, from the pack, in every prompt that writes the variety.
 */
const guide = houseGuide(VARIETY).join("\n");

test("every house mark that names its replacement is in the guide, as «form → replacement»", () => {
  const named = (VARIETY.houseMarks ?? []).filter((m) => typeof m.match === "string" && m.suggest);
  assert.ok(named.length > 0);
  for (const mark of named) assert.ok(guide.includes(`${String(mark.match)} → ${mark.suggest}`), String(mark.match));
});

test("what the house spelling does is said in words (the pattern marks' own reasons)", () => {
  for (const mark of (VARIETY.houseMarks ?? []).filter((m) => m.kind === "spelling" && typeof m.match !== "string")) {
    assert.ok(guide.includes(mark.reason), mark.reason);
  }
});

test("the pack's standard → variety pairs are named, so the known wrong forms come with their right ones", () => {
  const first = (VARIETY.leaks ?? []).find((rule) => typeof rule.match === "string" && rule.suggest)!;
  assert.ok(guide.includes(`${String(first.match)} → ${first.suggest}`));
});

test("the everyday words are written in the course's own spelling: none of them trips the purity gate", () => {
  const line = guide.split("\n").find((l) => l.includes("·"))!;
  const words = line.split(":").slice(1).join(":").split("·").map((w) => w.trim().split(" (")[0]!.replace(/\.$/, ""));
  assert.ok(words.length >= 20);
  const course = SITUATIONS.flatMap((p) => p.situations).flatMap((s) => s.phrases.map((x) => x.target));
  for (const word of words) assert.deepEqual(purityProblems(word, VARIETY, course), [], word);
});

test("the guide is in every prompt that writes the variety: answer and translation whole, the small conversation prompt its replacements", () => {
  for (const prompt of [systemPrompt(VARIETY), translatePrompt(VARIETY)]) assert.ok(prompt.includes(guide));
  assert.ok(conversePrompt(VARIETY).includes(houseGuide(VARIETY, "short").join("\n")));
});

test("the produce rules put meaning first and ask for the standard line in its own idiom", () => {
  const prompt = systemPrompt(VARIETY);
  assert.match(prompt, /MEANING FIRST/);
  assert.match(prompt, /its own idiom, never the dialect line copied word for word/);
});

test("the tone example's wrong line is wrong ONLY by the instruction that leaked in: its spelling is the house's", () => {
  const wrong = VARIETY.toneExample!.wrong;
  const spelling = purityProblems(wrong, VARIETY).filter((p) => p.kind === "spelling" || p.kind === "dialect");
  assert.deepEqual(spelling, []);
});
