import { test } from "node:test";
import assert from "node:assert/strict";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { apartness, cellOf, cellShows, differingWords, guessItems, headline, referenceDisagreements, spellings, spoken, type Lexicon } from "./grid.ts";
import type { AtlasWordMap } from "./atlas-types.ts";

const wordAtlas = ZURICH_GERMAN.family!.wordAtlas!;
const L: Lexicon = { atlas: wordAtlas.data, links: wordAtlas.links };
const SOURCE = L.atlas.source;
const AREAS = new Set((ZURICH_GERMAN.family!.areas ?? []).map((a) => a.id));

test("the generated atlas speaks only of the pack's own areas, and the reference is one of them", () => {
  assert.ok(AREAS.has(L.atlas.reference));
  for (const map of L.atlas.words) for (const area of Object.keys(map.areas)) assert.ok(AREAS.has(area), `${map.id}: ${area}`);
  for (const [a, row] of Object.entries(L.atlas.distances)) {
    assert.ok(AREAS.has(a));
    for (const [b, d] of Object.entries(row)) assert.deepEqual(d, L.atlas.distances[b]![a], `${a}–${b} is symmetric`);
  }
});

test("every link joins a map the atlas has to a headword the course teaches", () => {
  const targets = new Set((ZURICH_GERMAN.vocabulary ?? []).map((w) => w.target));
  const maps = new Set(L.atlas.words.map((m) => m.id));
  for (const [map, target] of Object.entries(L.links)) {
    assert.ok(maps.has(map), `no atlas map ${map}`);
    assert.ok(targets.has(target), `no headword «${target}»`);
  }
});

test("a cell with no evidence is unknown, never the reference's form", () => {
  const map: AtlasWordMap = { id: "9/999", title: "Probe", areas: { zueriduetsch: { places: 10, forms: [["probe", 10]] } } };
  assert.deepEqual(cellOf(map, "baerndueuetsch", SOURCE), { kind: "unknown" });
  // A form too rare to stand for the area is left out; nothing left is unknown too.
  const thin: AtlasWordMap = { id: "9/998", title: "Probe", areas: { baerndueuetsch: { places: 100, forms: [["selten", 5]] } } };
  assert.deepEqual(cellOf(thin, "baerndueuetsch", SOURCE), { kind: "unknown" });
});

test("every form shown is attested and cites its map", () => {
  for (const map of L.atlas.words) {
    for (const area of Object.keys(map.areas)) {
      const cell = cellOf(map, area, SOURCE);
      if (cell.kind === "unknown") continue;
      assert.equal(cell.status, "attested");
      assert.equal(cell.cite.locator, `SDS ${map.id} «${map.title}»`);
      assert.ok(cell.forms.every((f) => f.count <= cell.places && f.percent > 0));
    }
  }
});

test("spellings are compared as heard: doubled letters and brackets do not make a new word", () => {
  assert.equal(spoken("nüüt"), spoken("nüt"));
  assert.equal(spoken("Spiis(s)e"), spoken("Spiise"));
  assert.notEqual(spoken("nöd"), spoken("nid"));
  assert.deepEqual(spellings("nöd, nöt"), ["nöd", "nöt"]);
  assert.equal(headline("Glugger, Gluggi, Gluxer"), "Glugger, Gluggi");
  assert.equal(headline("Spri(i)s(s)e, Spri(i)s(s)ele", 1), "Spriisse");
});

/**
 * WHERE THE ATLAS AND THE COURSE DISAGREE ABOUT ZURICH (2026-12-14). Each is a
 * question for Zurich native speakers, not a correction: the survey is from
 * 1939–58. Pinned so that a new disagreement, or one resolved, is noticed.
 * `minority`: our form is on the map for Zurich, just not the commonest.
 */
test("the disagreements about Zurich itself are the known ones", () => {
  const found = referenceDisagreements(L, SOURCE).map((d) => `${d.map} ${d.ours}${d.minority ? " (minority)" : ""}`);
  assert.deepEqual(found, [
    "4/172 no (minority)",
    "5/115 merci",
    "6/027 ame",
    "6/101 dört",
    "6/108 ine (minority)",
    "6/110 ufe (minority)",
    "7/076 flicke (minority)",
  ]);
});

test("the measured answer to «which dialect is the most different?» is Valais German, and Bern differs from Zurich on words", () => {
  assert.equal(apartness(L)[0]!.area, "wallisertitsch");
  const bern = differingWords(L, "baerndueuetsch", SOURCE);
  assert.ok(bern.length >= 20, `Bern differs on ${bern.length} word maps`);
  assert.ok(bern.some((d) => cellShows(d.theirs, "grüessech")));
});

test("every guess item names a form most of its area says and no other area says half as often", () => {
  const items = guessItems(L);
  assert.ok(items.length >= 50);
  for (const item of items) {
    assert.ok(item.percent >= 50, `${item.form}`);
    if (item.runnerUp) assert.ok(item.runnerUp.percent < item.percent / 2, `${item.form}`);
  }
  assert.ok(items.some((i) => i.area === "baerndueuetsch"), "Bern has questions");
});
