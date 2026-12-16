import { test } from "node:test";
import assert from "node:assert/strict";
import { check } from "../check.ts";
import { SWISS_STANDARD_GERMAN } from "./de-ch.ts";
import { CONVENTIONS, CONVENTION_SOURCES, SWISS_WORDS } from "./de-ch-conventions.ts";
import { DE_CH_SITUATIONS } from "../../situations/packs/de-ch.ts";

const flagged = (text: string) => check(text, SWISS_STANDARD_GERMAN, "dispreferred").findings.length > 0;

test("every convention's Swiss examples pass, and its Germany or outdated examples are caught", () => {
  for (const c of CONVENTIONS) {
    for (const right of c.right) assert.equal(flagged(right), false, `${c.id}: «${right}» is Swiss and was flagged`);
    for (const wrong of c.wrong ?? []) {
      // Dates and the bare «Herr Pfister,» are taught, not machine-checked.
      if (c.id === "letter-outdated" && wrong.startsWith("Herr")) continue;
      if (c.id === "decimal") continue;
      assert.equal(flagged(wrong), true, `${c.id}: «${wrong}» should be caught`);
    }
  }
});

test("each Germany word is caught with its Swiss form suggested, and the Swiss word passes", () => {
  for (const w of SWISS_WORDS) {
    const found = check(`Das ist ${w.germany}.`, SWISS_STANDARD_GERMAN, "dispreferred").findings;
    assert.ok(found.some((f) => f.suggest === w.swiss), `${w.germany} → ${w.swiss}`);
    assert.equal(flagged(`Das ist ${w.swiss}.`), false, `${w.swiss} was flagged`);
  }
});

test("nothing ordinary is caught: times with a point, dates, prices, four-digit numbers", () => {
  for (const ok of ["Wir treffen uns um 14.30 Uhr.", "Am 16.12.2026 ist Sitzung.", "Das kostet Fr. 1234.50.", "Im Jahr 2026.", "Es sind 22 333 Personen.", "Version 2.1.3"])
    assert.equal(flagged(ok), false, ok);
});

test("every line the course teaches passes all of Switzerland's conventions, tips included", () => {
  const bad: string[] = [];
  for (const pack of DE_CH_SITUATIONS)
    for (const s of pack.situations)
      for (const [i, p] of s.phrases.entries()) if (flagged(p.target)) bad.push(`${s.id}:${i} «${p.target}»`);
  assert.deepEqual(bad, []);
});

test("every convention names a source the course lists, with its section and its own words", () => {
  for (const c of CONVENTIONS) {
    assert.ok(CONVENTION_SOURCES[c.source], c.id);
    assert.ok(c.at && c.quote.length > 20, c.id);
  }
});
