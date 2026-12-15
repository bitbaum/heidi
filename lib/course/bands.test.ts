import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { BAND_SKILLS, SKILL_CAPS, SKILL_SIZE, bandComplete, bandForms, type CourseBand } from "./bands.ts";
import { ZURICH_BANDS } from "../variety/packs/gsw-zh-bands.ts";
import { contentFor } from "../variety/content.ts";
import { VARIETY } from "../variety/active.ts";
import { SITUATIONS } from "../situations/active.ts";
import { ASKED_ITEMS, CHECKS, PACK_ITEMS } from "../domain/practice/published.ts";
import { askedAlone, meetsAlone } from "../domain/questions/bank.ts";
import { subjectOf } from "../domain/practice/subject.ts";
import { FORMS } from "../domain/check/forms.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { scorecard } from "./scorecard.ts";

const held = new Set([...CHECKS.values()].flatMap((f) => [...f.before, ...f.after]).map((i) => i.id));
const practised = new Set(ASKED_ITEMS.map((i) => i.id));
const pool = PACK_ITEMS.filter((item) => meetsAlone(item) && askedAlone(item));
const forms = bandForms(ZURICH_BANDS, pool, { practised, held });

describe("L10: the Zurich course's level bands", () => {
  test("are registered through the content registry", () => {
    assert.equal(contentFor(VARIETY).bands, ZURICH_BANDS);
  });

  test("describe capabilities, never a CEFR level", () => {
    const cefr = /\b(A1|A2|B1|B2|C1|C2|CEFR|GER|niveau|level)\b/i;
    for (const band of ZURICH_BANDS) {
      assert.ok(band.can.length > 0, band.id);
      assert.doesNotMatch(band.id, cefr);
      for (const can of band.can) {
        assert.doesNotMatch(can.de, cefr, band.id);
        assert.doesNotMatch(can.en, cefr, band.id);
      }
    }
  });

  test("are made of scenes that exist, each scene in one band", () => {
    const scenes = new Set(SITUATIONS.flatMap((p) => p.situations.map((s) => s.id)));
    const seen = new Set<string>();
    for (const band of ZURICH_BANDS)
      for (const scene of band.scenes) {
        assert.ok(scenes.has(scene), `${band.id}: ${scene}`);
        assert.ok(!seen.has(scene), `${scene} is in two bands`);
        seen.add(scene);
      }
  });

  test("every band has placement and exit forms in listening and reading, and production where replies exist", () => {
    for (const b of forms) {
      assert.ok(bandComplete(b), b.band.id);
      for (const skill of BAND_SKILLS) {
        const s = b.skills[skill];
        if (!s) continue;
        for (const form of FORMS) {
          assert.equal(s.forms[form].length, SKILL_SIZE[skill], `${b.band.id} ${skill} ${form}`);
          for (const item of s.forms[form]) assert.ok(item.kind in SKILL_CAPS[skill], `${item.kind} is not a ${skill} question`);
        }
        assert.deepEqual(s.forms.before.map((i) => i.kind), s.forms.after.map((i) => i.kind), "parallel forms");
      }
    }
    assert.ok(forms.some((b) => b.skills.production !== null), "at least one band checks a reply");
  });

  test("no question is asked twice, none is another check's, and a form's own scenes are its band's", () => {
    const all = forms.flatMap((b) => BAND_SKILLS.flatMap((skill) => (b.skills[skill] ? [...b.skills[skill]!.forms.before, ...b.skills[skill]!.forms.after] : [])));
    assert.equal(new Set(all.map((i) => i.id)).size, all.length);
    assert.equal(new Set(all.map(subjectOf)).size, all.length, "one line, one question");
    for (const item of all) assert.ok(!held.has(item.id), `${item.id} belongs to a sector check`);
  });

  test("reading exit forms ask nothing practice asks: a right answer is not a remembered one", () => {
    for (const b of forms) assert.equal(b.skills.reading?.independent, true, b.band.id);
  });

  test("the scorecard's L10 gate passes for Zurich only because its bands have exit forms", () => {
    const zurich = scorecard().find((row) => row.subject.id === "gsw-zh")!;
    assert.equal(zurich.gates.find((g) => g.id === "L10-path")?.passed, true);
    for (const row of scorecard()) {
      if (row.subject.pack === VARIETY.tag) continue;
      assert.equal(row.gates.find((g) => g.id === "L10-path")?.passed, false, row.subject.id);
    }
  });

  test("a band whose scenes cannot fill a form is incomplete", () => {
    const thin: CourseBand = { id: "thin", can: [{ de: "x", en: "x" }], scenes: ["bakery"] };
    const [b] = bandForms([thin], pool, { practised, held });
    assert.equal(b!.skills.listening, null);
    assert.equal(bandComplete(b!), false);
  });
});

test("no page claims an A1 or B2 level for the course", () => {
  for (const locale of LOCALES) {
    const text = JSON.stringify(getDictionary(locale));
    assert.doesNotMatch(text, /\b(A1|B2)[ -](?:Niveau|level|niveau|livello|уровень)/i, locale);
  }
});
