import { test } from "node:test";
import assert from "node:assert/strict";
import { moduleOf, statusFigures } from "./module.ts";
import { SECTORS } from "../../config/sectors.ts";
import { sceneById } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { sceneIdsOf } from "../orgs/sector-courses.ts";

const scenesOf = (id: string) => sceneIdsOf(SECTORS.find((s) => s.id === id)!, ACTIVE_COURSE.id).map((s) => sceneById(s)!);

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
  // All but the three shared conversations it lists: the job interview, receiving a patient, asking about pain.
  assert.ok(care.status.own >= 16 && care.status.situations - care.status.own <= 3, JSON.stringify(care.status));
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

test("a module's figures say each number once, and a zero in words rather than as a figure", () => {
  const base = { situations: 14, own: 14, lines: 298, reviewed: 0, recorded: 0 };
  // All of them the sector's own: one figure, not «14 Situations · 14 written for this sector».
  assert.deepEqual(statusFigures(base), [{ key: "allOwn", value: 14 }, { key: "lines", value: 298 }]);
  assert.deepEqual(statusFigures({ ...base, own: 4, situations: 10 }).map((f) => f.key), ["situations", "own", "lines"]);
  assert.deepEqual(statusFigures({ ...base, own: 0, situations: 7 }).map((f) => f.key), ["situations", "lines"]);
  assert.deepEqual(statusFigures({ ...base, reviewed: 12, recorded: 3 }).map((f) => f.key), ["allOwn", "lines", "reviewed", "recorded"]);
  // On every real sector no value is printed twice in a row.
  for (const sector of SECTORS) {
    const values = statusFigures(moduleOf(sector.id, scenesOf(sector.id), DISPLAY.vocabulary).status).map((f) => f.value);
    assert.ok(values.every((v, i) => v > 0 && v !== values[i - 1]), `${sector.id}: ${values.join(" · ")}`);
  }
});
