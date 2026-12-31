import { test } from "node:test";
import assert from "node:assert/strict";
import { LANGUAGE_MAP } from "./language-map.ts";
import { LANGUAGE_FACTS, MAPPED_LANGUAGES, PLANNED_LANGUAGES, SWISS_LANGUAGES } from "../config/languages.ts";
import { VARIETY } from "../variety/active.ts";
import { areasOf } from "../variety/family.ts";
import { MAP_AREAS, SILENT_SHAPES, labelFits } from "./language-areas.ts";

test("every dialect area of the pack is on the map, and the map draws no area the pack lacks", () => {
  const pack = areasOf(VARIETY).map((a) => a.id).sort();
  const drawn = MAP_AREAS.filter((a) => a.kind === "dialect").map((a) => a.id).sort();
  assert.deepEqual(drawn, pack);
});

test("French, Italian and Romansh are on the map, and each is taught or takes a sign-up", () => {
  const drawn = MAP_AREAS.filter((a) => a.kind === "language").map((a) => a.id).sort();
  assert.deepEqual(drawn, [...MAPPED_LANGUAGES].sort());
  for (const id of MAPPED_LANGUAGES) {
    const taught = SWISS_LANGUAGES.some((l) => l.id === id && l.status === "available");
    assert.ok(taught || PLANNED_LANGUAGES.some((l) => (l.id as string) === id), `${id} is neither taught nor open to a sign-up`);
  }
});

test("every area leads somewhere, and every shape is either a link or deliberately silent", () => {
  const shapes = Object.keys(LANGUAGE_MAP.shapes);
  assert.equal(MAP_AREAS.length + SILENT_SHAPES.length, shapes.length);
  for (const area of MAP_AREAS) {
    assert.match(area.path, area.kind === "dialect" ? /^dialect\/[a-z]+$/ : /^languages\/(fr|it|rm)$/);
    assert.ok(LANGUAGE_MAP.shapes[area.id].d.startsWith("M"));
  }
});

test("the map stays small and inside its own frame", () => {
  const bytes = Object.values(LANGUAGE_MAP.shapes).reduce((n, s) => n + s.d.length, 0);
  assert.ok(bytes < 30_000, `the map grew to ${bytes} bytes of path`);
  for (const [id, shape] of Object.entries(LANGUAGE_MAP.shapes)) {
    const [x, y] = shape.at;
    assert.ok(x >= 0 && x <= LANGUAGE_MAP.width && y >= 0 && y <= LANGUAGE_MAP.height, `${id} is marked outside the map`);
  }
});

test("the language figures are shares and counts, each with a source", () => {
  for (const id of MAPPED_LANGUAGES) {
    const f = LANGUAGE_FACTS[id];
    assert.ok(f.main > 0 && f.main < 100 && f.regular >= f.main);
    assert.ok(f.communes > 0 && f.cantons.length > 0 && f.sources.length >= 2);
  }
  assert.equal(LANGUAGE_FACTS.rm.idioms?.length, 5);
});

test("the big areas carry their name and the small ones do not", () => {
  assert.ok(labelFits("baerndueuetsch", "Bärndütsch"));
  assert.ok(labelFits("fr", "Français"));
  assert.ok(!labelFits("baseldytsch", "Baseldytsch"));
});
