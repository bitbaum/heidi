import { test } from "node:test";
import assert from "node:assert/strict";
import { PACK_ITEMS } from "./published.ts";
import { decoyCount, decoysFrom, tapsRight, tilesFor } from "./tiles.ts";
import { tilesOf } from "./kinds/build.ts";
import type { TranslateItem } from "./types.ts";
import { DISPLAY } from "../../variety/display.ts";

const LOCALE = DISPLAY.spelling.locale;
const TRANSLATE = PACK_ITEMS.filter((item): item is TranslateItem => item.kind === "translate");
const fold = (w: string) => w.toLocaleLowerCase(LOCALE).replace(/^[«»„“"'(]+|[«»„“"'),.!?;:—–…]+$/g, "");

test("every typed question in the course can be answered with tiles: its words and two or three decoys", () => {
  assert.ok(TRANSLATE.length > 50, "the course has typed questions to measure");
  const short: string[] = [];
  for (const item of TRANSLATE) {
    const tiles = tilesFor(item);
    assert.deepEqual(tiles.words, tilesOf(item.answer));
    if (tiles.extra.length !== decoyCount(tiles.words)) short.push(item.id);
  }
  assert.deepEqual(short, [], "a question without enough decoys");
});

test("a decoy is never a word of the sentence, and comes from the course's own lines", () => {
  const corpus = new Set<string>();
  for (const item of PACK_ITEMS) if (item.kind === "translate") for (const w of tilesOf(item.answer)) corpus.add(fold(w));
  for (const entry of DISPLAY.vocabulary) for (const w of tilesOf(entry.target)) corpus.add(fold(w));
  for (const item of TRANSLATE) {
    const own = new Set(tilesOf(item.answer).map(fold));
    for (const decoy of tilesFor(item).extra) {
      assert.ok(!own.has(fold(decoy)), `${item.id}: «${decoy}» is in the sentence`);
      assert.ok(corpus.has(fold(decoy)), `${item.id}: «${decoy}» is not a word of the course`);
    }
  }
});

test("the look-alike word is preferred, and the nearest shelf before the next", () => {
  const picked = decoysFrom("Nimm es Glas.", [["Spital Velo Gläser"], ["Glaas"]], { count: 2, seed: "x", locale: "de-CH" });
  assert.deepEqual(picked[0], "Gläser");
  assert.equal(picked.length, 2);
  assert.ok(!picked.includes("Glaas"), "a farther shelf was reached while the nearer one had words");
});

test("short words and accent-only twins are not offered", () => {
  const picked = decoysFrom("Grüezi mitenand.", [["es de Grüezi grüezi mitènand Morge"]], { count: 3, seed: "x", locale: "de-CH" });
  assert.deepEqual(picked, ["Morge"]);
});

test("the same question gets the same decoys", () => {
  const item = TRANSLATE[0]!;
  assert.deepEqual(tilesFor(item), tilesFor(item));
});

test("tiles are marked against the course line: case and punctuation do not count, order does", () => {
  assert.equal(tapsRight(["nämed", "Sie", "es", "Glas"], "Nämed Sie es Glas.", LOCALE), true);
  assert.equal(tapsRight(["Sie", "nämed", "es", "Glas."], "Nämed Sie es Glas.", LOCALE), false);
  assert.equal(tapsRight(["Nämed", "Sie", "es"], "Nämed Sie es Glas.", LOCALE), false);
});
