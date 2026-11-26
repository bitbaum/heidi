import { test } from "node:test";
import assert from "node:assert/strict";
import { VARIETY } from "../variety/active.ts";
import { areasOf, isTaught } from "../variety/family.ts";
import { SOURCES } from "../research/sources.ts";
import { ACCESSED, CELLS, DIALECTS, ITEMS, NOTE_IDS, PROFILE_SOURCES, RECOGNISE, REFERENCE, cell, lessonOf, patternChecks, typedForms } from "./register.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";

test("every dialect compared is an area of the pack, and the reference is the one taught", () => {
  const areas = areasOf(VARIETY);
  for (const id of DIALECTS) assert.ok(areas.some((a) => a.id === id), `${id} is not an area of the pack`);
  const taught = areas.find((a) => isTaught(VARIETY, a));
  assert.equal(taught?.id, REFERENCE);
});

test("the register is complete: one cell per item and dialect", () => {
  assert.equal(CELLS.length, ITEMS.length * DIALECTS.length);
  assert.equal(new Set(CELLS.map((c) => `${c.item}/${c.dialect}`)).size, CELLS.length);
});

test("every form has a source that exists, a locator and the day it was read", () => {
  for (const c of CELLS) {
    if (c.form === null) continue;
    assert.ok(c.sources.length > 0, `${c.item}/${c.dialect}: «${c.form}» has no source`);
    for (const s of c.sources) {
      assert.ok(s.id in SOURCES, `${c.item}/${c.dialect} cites unknown source ${s.id}`);
      assert.match(s.url, /^https:\/\//);
      assert.ok(s.locator.length > 8, `${c.item}/${c.dialect}: a source without a place in it`);
      assert.equal(s.accessed, ACCESSED);
    }
  }
  assert.match(ACCESSED, /^\d{4}-\d{2}-\d{2}$/);
});

test("an empty cell says why, shows no form and claims no source", () => {
  const empty = CELLS.filter((c) => c.form === null);
  assert.ok(empty.length > 0, "the register claims to know everything, which it does not");
  for (const c of empty) {
    assert.ok(c.note, `${c.item}/${c.dialect} is empty without a reason`);
    assert.deepEqual(c.sources, []);
    assert.deepEqual(c.also, []);
  }
});

test("the Zurich column is the pack's, not a second copy of it", () => {
  const packForms = new Set<string>();
  for (const w of VARIETY.vocabulary ?? []) {
    packForms.add(w.target);
    for (const f of w.forms ?? []) packForms.add(f.target);
  }
  for (const r of VARIETY.rules) if (r.suggest) packForms.add(r.suggest);
  const patterns = new Set(patternChecks().map((p) => p.item));
  for (const item of ITEMS) {
    const zurich = cell(item, REFERENCE);
    if (patterns.has(item)) continue;
    assert.ok(packForms.has(zurich.form as string), `${item}: «${zurich.form}» is not a form the pack teaches`);
  }
  // A pattern is not a word, so it is held against the pack form it describes.
  for (const p of patternChecks()) assert.ok(p.packForm.endsWith(p.ending), `${p.item}: the pack says «${p.packForm}»`);
});

test("no form is typed here that the pack already holds", () => {
  const held = new Set<string>();
  for (const w of VARIETY.vocabulary ?? []) {
    held.add(w.target);
    for (const f of w.forms ?? []) held.add(f.target);
  }
  for (const r of VARIETY.rules) {
    if (typeof r.match === "string") held.add(r.match);
    if (r.suggest) held.add(r.suggest);
  }
  const twice = typedForms().filter((f) => held.has(f));
  assert.deepEqual(twice, [], `typed in the register and held by the pack: ${twice.join(", ")}`);
});

test("a cell marked as Zurich's type shows Zurich's form", () => {
  for (const c of CELLS) if (c.sameAsReference) assert.equal(c.form, cell(c.item, REFERENCE).form);
  // And one that is not, differs — otherwise it was typed where a reference belonged.
  for (const c of CELLS) {
    if (c.form === null || c.sameAsReference) continue;
    assert.notEqual(c.form, cell(c.item, REFERENCE).form, `${c.item}/${c.dialect} retypes the Zurich form`);
  }
});

test("a lesson link points at something the course has", () => {
  const topics = new Set((VARIETY.grammar ?? []).map((g) => g.id));
  for (const item of ITEMS) {
    const lesson = lessonOf(item);
    if (lesson?.route === "grammar") assert.ok(topics.has(lesson.topic), `${item}: no grammar topic ${lesson.topic}`);
  }
});

test("an area is recognised by forms the register actually has for it", () => {
  for (const id of DIALECTS) {
    assert.equal(RECOGNISE[id]?.length, 3, `${id} is recognised by three forms`);
    for (const item of RECOGNISE[id]) assert.notEqual(cell(item, id).form, null, `${id} is recognised by an empty cell (${item})`);
    if (id !== REFERENCE) {
      const distinct = RECOGNISE[id].filter((item) => !cell(item, id).sameAsReference);
      assert.equal(distinct.length, 3, `${id}: a mark that does not differ from Zurich marks nothing`);
    }
    for (const s of PROFILE_SOURCES[id]) assert.ok(s in SOURCES);
    assert.ok(PROFILE_SOURCES[id].length > 0);
  }
});

test("every item, note and compared area has words in every language", () => {
  for (const locale of LOCALES) {
    const t = getDictionary(locale).dialects;
    for (const item of ITEMS) assert.ok((t.items as Record<string, string>)[item], `${locale}: no name for ${item}`);
    for (const note of NOTE_IDS) assert.ok((t.notes as Record<string, string>)[note], `${locale}: no words for note ${note}`);
    for (const id of DIALECTS) {
      const area = (t.areas as Record<string, { where: string; follow: string }>)[id];
      assert.ok(area?.where && area.follow, `${locale}: no profile for ${id}`);
    }
  }
});

test("a cell that differs from the taught one reads differently, so the comparison never marks a difference in nothing", () => {
  for (const c of CELLS) if (c.form !== null && !c.sameAsReference) assert.notEqual(c.form.toLowerCase(), cell(c.item, REFERENCE).form?.toLowerCase());
});
