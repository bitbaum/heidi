import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { atlasCovers, dialectWords } from "./by-area.ts";
import { cellOf } from "./grid.ts";
import { GRID } from "./grid-active.ts";
import { DISPLAY } from "../variety/display.ts";

describe("the atlas's words in one dialect", () => {
  const grid = GRID!;

  test("every form shown is the atlas's own, for that area, never another area's", () => {
    for (const area of DISPLAY.areas) {
      for (const row of dialectWords(grid, area.id)) {
        const map = grid.atlas.words.find((m) => m.id === row.map)!;
        const cell = cellOf(map, area.id, grid.atlas.source);
        if (row.forms === null) assert.equal(cell.kind, "unknown", `${area.id} ${row.map}`);
        else assert.deepEqual(row.forms, cell.kind === "forms" ? cell.forms.slice(0, 2) : null);
      }
    }
  });

  test("fragments and patterns are left out, and real words remain", () => {
    const rows = dialectWords(grid, "baerndueuetsch");
    assert.ok(rows.every((r) => !/[-[]/.test(r.meaning)));
    assert.ok(rows.length >= 50, `only ${rows.length} words`);
  });

  test("the course's headword is attached where the course links the map", () => {
    const linked = dialectWords(grid, "baerndueuetsch").filter((r) => r.course);
    assert.ok(linked.length > 0);
    for (const r of linked) assert.equal(r.course, grid.links[r.map]);
  });

  test("Liechtenstein is not in this atlas, and the page can tell", () => {
    assert.equal(atlasCovers(grid, "liechtensteinerisch"), false);
    assert.equal(atlasCovers(grid, "wallisertitsch"), true);
    assert.ok(dialectWords(grid, "liechtensteinerisch").every((r) => r.forms === null));
  });
});
