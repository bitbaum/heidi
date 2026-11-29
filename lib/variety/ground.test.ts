import { test } from "node:test";
import assert from "node:assert/strict";
import { grounding, groundingNote } from "./ground.ts";
import { VARIETY } from "./active.ts";
import { SCENES } from "../situations/display.ts";

const LINES = SCENES.flatMap((scene) => scene.phrases);

test("the lines the chat misread on 2026-11-29 are found in the material, with their meaning", () => {
  for (const [message, meaning] of [
    ["Ab zähni isch Nachtrueh, gäll.", /zehn/],
    ["Chönd Sie ächli ufrucke?", /aufrücken/],
    ["Chasch du hüt Namittag bi ere verbiluege?", /vorbeischauen/],
  ] as const) {
    const found = grounding(message, VARIETY, LINES);
    assert.ok(found.lines.some((l) => meaning.test(l.bridge)), `${message}: ${JSON.stringify(found.lines)}`);
  }
});

test("words of the vocabulary are named, forms included, and nothing is invented", () => {
  const found = grounding("Häsch du geschter öppis gseh?", VARIETY, []);
  const said = found.words.map((w) => w.target).join(" ");
  assert.match(said, /geschter/);
  assert.match(said, /öppis/);
  for (const word of found.words) assert.ok(word.bridge.trim(), `${word.target} has no meaning`);
});

test("a message the material knows nothing about adds nothing to the prompt", () => {
  const found = grounding("Please translate: the meeting is at noon.", VARIETY, LINES);
  assert.equal(found.lines.length, 0);
  assert.equal(groundingNote({ lines: [], words: [] }, "German"), "");
});

test("short lines and one word in common are not evidence", () => {
  const found = grounding("Merci vilmal, bis morn!", { vocabulary: [] }, [{ target: "Merci.", bridge: "Danke." }, { target: "Bis morn am achti im Büro.", bridge: "Bis morgen um acht im Büro." }]);
  assert.deepEqual(found.lines, []);
});
