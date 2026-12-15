import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { courseCells, coverageOf, nativelyConfirmed, reviewQueue } from "./cells.ts";
import { FIRST_AREA, GRID_CONCEPTS, HEADWORDS, gridFor } from "./course-grid.ts";
import { registerConcepts } from "./register-concepts.ts";
import type { Concept, LexForm } from "./forms.ts";
import { SOURCES } from "../research/sources.ts";
import { CELLS } from "../dialects/register.ts";

const ev = (kind: LexForm["evidence"][number]["kind"], source = "s", locator?: string) => ({ kind, source, ...(locator ? { locator } : {}) });

describe("the cell model", () => {
  const concepts: Concept[] = [
    { id: "a", meaning: "A", course: "wordA", forms: [{ area: "x", text: "fa", share: 30, status: "attested", evidence: [ev("atlas")] }, { area: "x", text: "fa2", share: 60, status: "attested", evidence: [ev("atlas")] }] },
    { id: "b", meaning: "B", course: "wordB", forms: [{ area: "y", text: "fb", status: "attested", evidence: [ev("atlas")] }] },
    { id: "c", meaning: "C", course: "wordC", forms: [{ area: "x", text: "fc", status: "contested", evidence: [ev("dictionary")] }] },
    { id: "d", meaning: "D", course: "wordD", forms: [{ area: "x", text: "fd", status: "confirmed", evidence: [ev("native", "n1"), ev("native", "n2")] }] },
    { id: "e", meaning: "E", course: "wordE", forms: [{ area: "x", text: "fe", status: "confirmed", evidence: [ev("native", "n1")] }] },
  ];
  const cells = courseCells(concepts, "x", ["wordA", "wordB", "wordC", "wordD", "wordE"]);

  test("no source, no form: unknown, and never another area's form", () => {
    const b = cells.find((c) => c.headword === "wordB")!;
    assert.equal(b.status, "unknown");
    assert.deepEqual(b.forms, []);
  });

  test("forms keep their evidence, commonest first; contested wins over attested", () => {
    assert.deepEqual(cells[0]!.forms.map((f) => f.text), ["fa2", "fa"]);
    assert.equal(cells.find((c) => c.headword === "wordC")!.status, "contested");
  });

  test("confirmed takes two native speakers: one is still pending", () => {
    assert.equal(cells.find((c) => c.headword === "wordD")!.native, "confirmed");
    const e = cells.find((c) => c.headword === "wordE")!;
    assert.equal(nativelyConfirmed(e.forms[0]!), false);
    assert.equal(e.native, "pending");
    assert.equal(e.status, "attested");
  });

  test("coverage counts and the review queue asks contested first", () => {
    const cov = coverageOf(cells, "x");
    assert.equal(cov.headwords, 5);
    assert.equal(cov.unknown, 1);
    assert.equal(cov.known, 4);
    assert.equal(cov.nativePending, 3);
    const q = reviewQueue(cells);
    assert.equal(q[0]!.form.text, "fc");
    assert.ok(!q.some((i) => i.headword === "wordD"), "a confirmed form is not asked again");
  });
});

describe("Bern first", () => {
  test("the first area is the head of the roadmap, and it is Bern", () => {
    assert.equal(FIRST_AREA, "baerndueuetsch");
  });

  const bern = gridFor(FIRST_AREA!);

  test("one cell per course headword; unknown cells hold nothing; every form is Bernese and sourced", () => {
    assert.equal(bern.cells.length, HEADWORDS.length);
    assert.ok(bern.coverage.known > 0, "the premise: sources give Bernese forms for some course words");
    assert.ok(bern.coverage.unknown > 0, "and not for all: the gap is counted, not filled");
    for (const cell of bern.cells) {
      if (cell.status === "unknown") assert.deepEqual(cell.forms, [], cell.headword);
      for (const form of cell.forms) {
        assert.equal(form.area, FIRST_AREA, `${cell.headword}: a form from ${form.area}`);
        assert.ok(form.evidence.length > 0, `${cell.headword} «${form.text}»: no evidence`);
        for (const e of form.evidence) assert.ok(e.source in SOURCES, `${cell.headword}: ${e.source}`);
        assert.notEqual(form.status, "draft", `${cell.headword}: no draft exists yet`);
      }
    }
  });

  test("native confirmation is pending everywhere: no Bernese speaker has confirmed a form yet", () => {
    assert.equal(bern.coverage.byStatus.confirmed, 0);
    assert.equal(bern.coverage.nativePending, bern.coverage.known);
    assert.equal(bern.queue.length, bern.cells.reduce((n, c) => n + c.forms.length, 0));
  });

  test("the register's Bernese cells reach the grid as they are, and a «nicht belegt» cell gives nothing", () => {
    const concepts = registerConcepts();
    for (const cell of CELLS.filter((c) => c.dialect === FIRST_AREA)) {
      const concept = concepts.find((c) => c.id === `register-${cell.item}`);
      if (!concept) continue; // a pattern row: not a word
      const forms = concept.forms.filter((f) => f.area === FIRST_AREA);
      if (cell.form === null) assert.deepEqual(forms, [], cell.item);
      else assert.ok(forms.some((f) => f.text === cell.form), `${cell.item}: «${cell.form}» missing`);
    }
    assert.ok(GRID_CONCEPTS.length > concepts.length);
  });
});
