import { test } from "node:test";
import assert from "node:assert/strict";
import { DISPLAY } from "../variety/display.ts";
import { GRID } from "./grid-active.ts";
import { differingWords, neighboursOf } from "./grid.ts";
import { factsOf } from "./facts.ts";
import { LEXICON, REFERENCE_PLACE } from "../lexicon/all.ts";
import { conceptsFor, shippable } from "../lexicon/forms.ts";
import { SOURCES } from "../research/sources.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";

/**
 * What a dialect page (`app/[locale]/dialect/[area]`) has to say, per area:
 * fun facts, history, distance and words, every one from a source in the
 * repository and shown with it. Nothing here is written for the page: it
 * checks that the data each section reads is there and cited.
 */
const grid = GRID!;
const ref = grid.atlas.reference;

test("every area has a fact worth knowing, each citing a source the repository holds", () => {
  for (const area of DISPLAY.areas) {
    const facts = factsOf(area.id);
    assert.ok(facts.some((f) => f.kind === "fact"), `${area.id}: no fact`);
    for (const f of facts) assert.ok(f.source in SOURCES, `${area.id}: ${f.source}`);
  }
});

test("history: the dialects the pipeline starts with, and Liechtenstein, each have some", () => {
  for (const id of ["baerndueuetsch", "wallisertitsch", "liechtensteinerisch", "baseldytsch"]) {
    assert.ok(factsOf(id).some((f) => f.kind === "history"), `${id}: no history`);
  }
});

test("distance and words: from the atlas where it surveyed the area, from the area's own sources where it did not", () => {
  for (const area of DISPLAY.areas) {
    if (area.id === ref) continue;
    if (grid.atlas.distances[area.id]) {
      assert.ok(neighboursOf(grid, area.id).length > 0, `${area.id}: no distances`);
      assert.ok(differingWords(grid, area.id, grid.atlas.source).length > 0, `${area.id}: no differing words`);
      continue;
    }
    // Not in the atlas (Liechtenstein): its words come from the shared word
    // list, every form with evidence, the reference place present.
    const rows = conceptsFor(LEXICON, area.id).filter((r) => r.forms.some(shippable));
    assert.ok(rows.length > 0, `${area.id}: neither atlas nor recorded words`);
    const [place] = REFERENCE_PLACE[area.id] ?? [];
    assert.ok(place, `${area.id}: no reference place`);
    for (const { concept, forms } of rows) {
      assert.ok(forms.some((f) => f.place === place), `${concept.id}: nothing from ${place}`);
      for (const f of forms) for (const e of f.evidence) assert.ok(e.source in SOURCES, `${concept.id}: ${e.source}`);
    }
  }
});

test("the recorded-words section has its words in every language", () => {
  for (const locale of LOCALES) {
    const r = getDictionary(locale).dialect.grid.recorded;
    assert.match(r.lead, /\{ref\}/, locale);
    assert.match(r.lead, /\{others\}/, locale);
    assert.match(r.all, /\{count\}/, locale);
    assert.ok(r.title.trim(), locale);
  }
});

test("an area's photo is of a listed, credited picture, for an area that exists", async () => {
  const { AREA_PHOTOS, PHOTOS } = await import("../config/photos.ts");
  const ids = new Set(DISPLAY.areas.map((a) => a.id));
  for (const [area, photos] of Object.entries(AREA_PHOTOS)) {
    assert.ok(ids.has(area), `${area}: not an area`);
    for (const id of [photos.light, photos.dark]) assert.ok(PHOTOS[id]?.author, `${area}: ${id} uncredited`);
  }
});
