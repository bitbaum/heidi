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

test("a plural verb form is said to be plural, never the third person singular", async () => {
  const { ZURICH_GERMAN } = await import("./packs/gsw-zh.ts");
  const of = ZURICH_GERMAN.personOf ?? {};
  // A verb whose plural form differs from its third person, read from the pack.
  const verb = ZURICH_GERMAN.vocabulary!.find((e) => {
    const plural = e.forms?.find((f) => of[f.label as keyof typeof of] === "plural");
    const third = e.forms?.find((f) => of[f.label as keyof typeof of] === "third");
    return plural && third && plural.target !== third.target && /^\p{L}+$/u.test(plural.target);
  })!;
  const plural = verb.forms!.find((f) => of[f.label as keyof typeof of] === "plural")!;
  const third = verb.forms!.find((f) => of[f.label as keyof typeof of] === "third")!;
  const note = grounding(`${plural.target} er das`, ZURICH_GERMAN, []).words.find((w) => w.target.startsWith(plural.target))!;
  assert.match(note.bridge, new RegExp(`never ${third.label}, whose form is «${third.target}»`));
});

test("a spelling with a long vowel finds the word: «Ziischtig» is «Zischtig»", async () => {
  const { ZURICH_GERMAN } = await import("./packs/gsw-zh.ts");
  // A one-word entry of the pack with a single vowel, written with it doubled.
  const entry = ZURICH_GERMAN.vocabulary!.find((e) => /^\p{L}+$/u.test(e.target) && /[aeiouäöü](?![aeiouäöü])/i.test(e.target) && !/(\p{L})\1/u.test(e.target))!;
  const longer = entry.target.replace(/([aeiouäöü])/i, "$1$1");
  const found = grounding(`Am ${longer} chunt er.`, ZURICH_GERMAN, []).words;
  assert.ok(found.some((w) => w.bridge.startsWith(entry.bridge)), `${longer} did not find ${entry.target}`);
});
