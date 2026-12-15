import { test } from "node:test";
import assert from "node:assert/strict";
import { CULTURE_RECORDS, lessonRefusal, showableAsLesson, type CultureRecord } from "./records.ts";
import { CONVENTIONS, isConvention } from "../situations/conventions.ts";
import { SOURCES } from "../research/sources.ts";
import { SCENES, sceneById } from "../situations/display.ts";

const READY: CultureRecord = {
  id: "fixture",
  source: { kind: "convention", convention: "order-as-a-wish", cites: ["kuenzle-2011"] },
  permission: { kind: "own-lines-cited-claim" },
  region: "deutschschweiz",
  register: "formal",
  context: "bakery",
  review: { status: "approved", by: "Editor", at: "2026-12-15" },
};

test("contract: nothing lacking a reuse permission or an editorial review is shown as a lesson", () => {
  assert.equal(showableAsLesson(READY), true);
  assert.equal(lessonRefusal({ ...READY, permission: { kind: "to-clear" } }), "no-permission");
  assert.equal(lessonRefusal({ ...READY, permission: { kind: "licensed", licence: "", url: "https://x" } }), "no-permission");
  assert.equal(lessonRefusal({ ...READY, review: { status: "unreviewed" } }), "not-reviewed");
  assert.equal(lessonRefusal({ ...READY, review: { status: "rejected", by: "Editor", at: "2026-12-15" } }), "not-reviewed");
  assert.equal(lessonRefusal({ ...READY, review: { status: "approved", by: " ", at: "2026-12-15" } }), "not-reviewed", "approved by nobody is not approved");
  assert.equal(lessonRefusal({ ...READY, review: { status: "approved", by: "Editor", at: "soon" } }), "not-reviewed");
  assert.equal(lessonRefusal({ ...READY, source: { kind: "to-identify", mentionedIn: "x" } }), "no-source");
  assert.equal(lessonRefusal({ ...READY, source: { kind: "convention", convention: "order-as-a-wish", cites: [] } }), "no-source");
  assert.equal(lessonRefusal({ ...READY, region: null }), "no-region");
  assert.equal(lessonRefusal({ ...READY, register: null }), "no-register");
  assert.equal(lessonRefusal({ ...READY, context: null }), "no-context");
});

test("every record in the registry that is showable has everything; none is showable unreviewed", () => {
  for (const r of CULTURE_RECORDS) {
    if (showableAsLesson(r)) {
      assert.notEqual(r.permission.kind, "to-clear", r.id);
      assert.equal(r.review.status, "approved", r.id);
    }
    if (r.review.status !== "approved") assert.equal(showableAsLesson(r), false, r.id);
  }
});

test("seeded only from what exists: conventions with their own sources, scenes that exist, and the workshop clips still to identify", () => {
  const ids = CULTURE_RECORDS.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const r of CULTURE_RECORDS) {
    const src = r.source;
    if (src.kind === "convention") {
      assert.ok(isConvention(src.convention), r.id);
      assert.deepEqual([...src.cites], [...CONVENTIONS[src.convention].sources], `${r.id}: the convention's own sources, no others`);
      for (const s of src.cites) assert.ok(s in SOURCES, s);
      assert.ok(r.context && sceneById(r.context), `${r.id}: context is a real scene`);
      const carried = SCENES.find((s) => s.id === r.context)!.phrases.some((p) => p.convention === src.convention);
      assert.ok(carried, `${r.id}: its scene has a line carrying the convention`);
    } else {
      assert.equal(r.permission.kind, "to-clear", `${r.id}: an unidentified clip has no permission`);
      assert.equal(r.region, null, `${r.id}: nothing invented about it`);
      assert.equal(showableAsLesson(r), false);
    }
  }
  assert.equal(CULTURE_RECORDS.filter((r) => r.source.kind === "to-identify").length, 2, "the two clips the workshop mentioned");
});
