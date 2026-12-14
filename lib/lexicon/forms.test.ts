import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { LEXICON, REFERENCE_PLACE } from "./all.ts";
import { DRAFT_AREAS, conceptsFor, shippable } from "./forms.ts";
import { playable } from "./audio.ts";
import { SOURCES } from "../research/sources.ts";
import { DISPLAY } from "../variety/display.ts";

describe("the shared word list", () => {
  const areas = new Set(DISPLAY.areas.map((a) => a.id));

  test("every form names a known area, carries evidence, and every source exists", () => {
    for (const c of LEXICON) {
      for (const f of c.forms) {
        assert.ok(areas.has(f.area), `${c.id}: unknown area ${f.area}`);
        assert.ok(f.evidence.length > 0, `${c.id} ${f.area} «${f.text}» has no evidence`);
        for (const e of f.evidence) assert.ok(e.source in SOURCES, `${c.id}: unknown source ${e.source}`);
      }
    }
  });

  test("everything shipped is shippable: no attested form rests on a draft, no draft outside the measured areas", () => {
    for (const c of LEXICON) for (const f of c.forms) assert.ok(shippable(f), `${c.id} ${f.area} «${f.text}» (${f.status})`);
    assert.ok(!DRAFT_AREAS.includes("liechtensteinerisch") && !DRAFT_AREAS.includes("wallisertitsch"), "drafting was measured too weak there");
  });

  test("concept ids are unique", () => {
    const ids = LEXICON.map((c) => c.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  test("a recording names a file under public/audio, and the page offers only those that are there", () => {
    // Fetched by `scripts/li-audio.py` (CC0 checked per file); a page shows a
    // play button only for a file that exists (`playable`), so a recording
    // not yet fetched is simply not offered.
    for (const c of LEXICON) for (const f of c.forms) for (const e of f.evidence) {
      if (e.audio) assert.match(e.audio, /^\/audio\/[a-z]+\/[a-z]+-\d+\.mp3$/, `${c.id}: ${e.audio}`);
    }
    assert.equal(playable("/audio/li/no-such-file-0.mp3"), false);
  });

  test("Liechtenstein: three places per word, the reference place always present", () => {
    const li = conceptsFor(LEXICON, "liechtensteinerisch");
    assert.equal(li.length, 17);
    for (const { concept, forms } of li) {
      const places = new Set(forms.map((f) => f.place));
      for (const p of REFERENCE_PLACE.liechtensteinerisch!) assert.ok(places.has(p), `${concept.meaning}: no form from ${p}`);
    }
  });

  test("every Swiss area has the atlas's words", () => {
    for (const area of DISPLAY.areas) {
      if (area.country) continue;
      assert.ok(conceptsFor(LEXICON, area.id).length >= 50, area.id);
    }
  });
});
