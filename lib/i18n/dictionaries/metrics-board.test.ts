import { test } from "node:test";
import assert from "node:assert/strict";
import { CATALOG, DOMAINS, STREAMS } from "../../kits/metrics/catalog.ts";
import { LENSES } from "../../kits/metrics/lenses.ts";
import { boardWords } from "./metrics-board.ts";

test("Heidi's German names every figure, lens, domain and stream", () => {
  const de = boardWords("de");
  for (const d of CATALOG) assert.ok(de.figures[d.id]?.label && de.figures[d.id]?.about, d.id);
  for (const l of LENSES) assert.ok(de.lenses[l.id], l.id);
  for (const k of Object.keys(DOMAINS)) assert.ok(de.domains[k as keyof typeof DOMAINS], k);
  for (const k of Object.keys(STREAMS)) assert.ok(de.streams[k as keyof typeof STREAMS], k);
});
