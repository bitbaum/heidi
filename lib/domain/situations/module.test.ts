import { test } from "node:test";
import assert from "node:assert/strict";
import { moduleOf } from "./module.ts";
import { SECTORS } from "../../config/sectors.ts";
import { sceneById } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";

const scenesOf = (id: string) => SECTORS.find((s) => s.id === id)!.scenes.map((s) => sceneById(s)!);

test("every kind of organisation has a module read from the packs, and its figures add up", () => {
  for (const sector of SECTORS) {
    const scenes = scenesOf(sector.id);
    const m = moduleOf(sector.id, scenes, DISPLAY.vocabulary);
    assert.equal(m.status.situations, scenes.length);
    assert.equal(m.status.lines, scenes.reduce((n, s) => n + s.phrases.length, 0));
    assert.ok(m.status.reviewed <= m.status.lines);
    assert.ok(m.sample.length > 0, sector.id);
    assert.ok(m.sample.every((p) => p.direction === "hear"));
    // Every word shown is one the module's lines use.
    const text = scenes.flatMap((s) => s.phrases.map((p) => p.target.toLocaleLowerCase())).join(" ");
    for (const w of m.words) assert.ok(text.includes(w.target.toLocaleLowerCase()), `${sector.id}: ${w.target}`);
  }
});

test("care's situations are its own; the others borrow from everyday life until theirs are written", () => {
  const care = moduleOf("care", scenesOf("care"), DISPLAY.vocabulary);
  assert.equal(care.status.own, care.status.situations);
  const hospitals = moduleOf("hospitals", scenesOf("hospitals"), DISPLAY.vocabulary);
  assert.ok(hospitals.status.own < hospitals.status.situations);
});

test("nothing is recorded yet, and the page cannot say otherwise", () => {
  for (const sector of SECTORS) assert.equal(moduleOf(sector.id, scenesOf(sector.id), DISPLAY.vocabulary).status.recorded, 0);
});

test("a word with two meanings is listed with both, so a line beside it is never contradicted", () => {
  const scene = { id: "s", domain: "care", review: { reviewed: 0 }, phrases: [{ target: "Mir tuet de Chopf weh.", bridge: "Mir tut der Kopf weh.", direction: "hear" }] } as never;
  const mod = moduleOf("care", [scene], [{ target: "mir", bridge: "wir" }], {}, { mir: { other: "mir" } });
  assert.deepEqual(mod.words, [{ target: "mir", bridge: "wir · mir" }]);
});
