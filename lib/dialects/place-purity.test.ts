import { test } from "node:test";
import assert from "node:assert/strict";
import { foreignPlaceForms } from "./place-purity.ts";
import { scan, targetTexts } from "./purity.ts";
import { LIECHTENSTEIN_WIKIPEDIA } from "../lexicon/packs/li-wikipedia.ts";
import { GSW_LI_GROUNDWORK, LIECHTENSTEIN_GERMAN } from "../variety/packs/gsw-li.ts";
import { SHIPPED_PACKS } from "../variety/active.ts";
import { COURSES } from "../course/registry.ts";
import { SOURCES } from "../research/sources.ts";
import { check } from "../variety/check.ts";
import type { Concept } from "../lexicon/forms.ts";

const AREA = GSW_LI_GROUNDWORK.area;
const REF = GSW_LI_GROUNDWORK.reference.recordedIn;

test("a form only another place gives is foreign; one the reference place also gives is not; silence says nothing", () => {
  const concepts: Concept[] = [
    {
      id: "c1",
      meaning: "Stein",
      forms: [
        { area: "a", place: "Ref", text: "Schtaa", status: "attested", evidence: [{ kind: "reference", source: "s" }] },
        { area: "a", place: "Other", text: "Schtòò", status: "attested", evidence: [{ kind: "reference", source: "s" }] },
      ],
    },
    {
      id: "c2",
      meaning: "Laub",
      forms: [
        { area: "a", place: "Ref", text: "Loob", status: "attested", evidence: [{ kind: "reference", source: "s" }] },
        { area: "a", place: "Other", text: "Loob", status: "attested", evidence: [{ kind: "reference", source: "s" }] },
      ],
    },
    // The reference place is silent here: the other place's form is no claim.
    { id: "c3", meaning: "Wespe", forms: [{ area: "a", place: "Other", text: "Wèschpl", status: "attested", evidence: [{ kind: "reference", source: "s" }] }] },
  ];
  const foreign = foreignPlaceForms(concepts, "a", "Ref");
  assert.deepEqual([...foreign.keys()], ["schtò"]);
  assert.equal(foreign.get("schtò")![0]!.area, "Other");
  assert.equal(scan([{ path: "x", text: "En Schtòò." }], foreign).length, 1);
  assert.equal(scan([{ path: "x", text: "En Schtaa, s Loob." }], foreign).length, 0);
});

test("the Liechtenstein skeleton teaches the reference place only: no target is a form only Mauren or Triesenberg gives", () => {
  const foreign = foreignPlaceForms(LIECHTENSTEIN_WIKIPEDIA, AREA, REF);
  assert.ok(foreign.size > 0, "the premise: the sources give other places' forms to guard against");
  const hits = scan(targetTexts(LIECHTENSTEIN_GERMAN), foreign);
  assert.deepEqual(hits.map((h) => `${h.token} (${h.foreign.map((f) => f.area).join(", ")})`), []);
});

test("every target of the skeleton is a sourced row, from an opened source, attested and awaiting a native speaker", () => {
  const rows = new Map(GSW_LI_GROUNDWORK.forms.map((f) => [f.form, f]));
  const targets = [...LIECHTENSTEIN_GERMAN.correspondences.map((c) => c.target), ...LIECHTENSTEIN_GERMAN.rules.map((r) => r.suggest!)];
  for (const t of targets) assert.ok(rows.has(t), `${t}: no sourced row`);
  for (const row of GSW_LI_GROUNDWORK.forms) {
    assert.ok(row.source in SOURCES, `${row.form}: ${row.source}`);
    assert.match(row.research, /^§2\.[12] [FW]\d+$/, `${row.form}: no row of the research doc`);
    assert.equal(row.status, "attested");
    assert.equal(row.native, "pending");
    // Only the reference's forms: Unterland and Triesenberg are notes.
    assert.ok(!(GSW_LI_GROUNDWORK.notes as readonly string[]).includes(row.scope), row.form);
  }
  // Where the Wikipedia table gives Schaan's form, the skeleton's agrees with it.
  for (const row of GSW_LI_GROUNDWORK.forms.filter((f) => f.scope === "Schaan")) {
    const concept = LIECHTENSTEIN_WIKIPEDIA.find((c) => c.meaning === row.meaning);
    assert.ok(concept?.forms.some((f) => f.place === REF && f.text === row.form), `${row.form} is not Schaan's form in the table`);
  }
});

test("the Swiss forms the sources name are caught, and the reference form is offered", () => {
  const result = check("Ds Chind fahrt mit em Velo.", LIECHTENSTEIN_GERMAN);
  assert.equal(result.ok, false);
  assert.deepEqual(result.findings.map((f) => f.form.toLowerCase()).sort(), ["chind", "velo"]);
  assert.ok(result.findings.every((f) => f.severity === "foreign" && f.suggest));
});

test("groundwork, not a course: not shipped, not served, unverified claims kept apart", () => {
  assert.equal(GSW_LI_GROUNDWORK.shipped, false);
  assert.ok(!SHIPPED_PACKS.some((p) => p.tag === LIECHTENSTEIN_GERMAN.tag));
  assert.ok(!COURSES.some((c) => c.pack === LIECHTENSTEIN_GERMAN.tag));
  assert.ok(GSW_LI_GROUNDWORK.unverified.length > 0);
  // An unverified word is used nowhere in the pack.
  const text = JSON.stringify(targetTexts(LIECHTENSTEIN_GERMAN));
  for (const word of ["Hoi", "gsi", "Käsknöpfle"]) assert.ok(!text.includes(word), word);
});
