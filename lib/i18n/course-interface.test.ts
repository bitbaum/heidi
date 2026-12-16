import { test } from "node:test";
import assert from "node:assert/strict";
import { overlay, overlayFaults, overlayPaths } from "./course-interface.ts";
import { COURSE_INTERFACE } from "../variety/packs/interface/index.ts";
import { COURSES, DEFAULT_COURSE, courseById } from "../course/registry.ts";
import { getDictionary } from "./index.ts";
import { de } from "./dictionaries/de.ts";
import { en } from "./dictionaries/en.ts";
import { fr } from "./dictionaries/fr.ts";
import { gsw } from "./dictionaries/gsw.ts";
import { it } from "./dictionaries/it.ts";
import { rm } from "./dictionaries/rm.ts";
import { ru } from "./dictionaries/ru.ts";
import { LOCALES } from "./locales.ts";

const RAW = { de, en, fr, gsw, it, rm, ru };

test("overlay replaces leaves, merges objects, and keeps what it does not touch as the same object", () => {
  const base = { a: { b: "x", c: "y" }, d: { e: "z" }, list: ["1", "2"] };
  const out = overlay(base, { a: { b: "X" }, list: ["3"] });
  assert.deepEqual(out, { a: { b: "X", c: "y" }, d: { e: "z" }, list: ["3"] });
  assert.equal(out.d, base.d);
  assert.equal(overlay(base, undefined), base);
});

test("a fault is a key the dictionary does not have, or a value of another shape", () => {
  const base = { a: { b: "x" }, list: ["1"] };
  assert.deepEqual(overlayFaults(base, { a: { b: "y" }, list: ["2"] }), []);
  assert.deepEqual(overlayFaults(base, { a: { c: "y" } }), ["a.c: not in the dictionary"]);
  assert.deepEqual(overlayFaults(base, { list: "2" }), ["list: string for array"]);
});

test("every course's own words replace only what the dictionary has, in all seven languages alike", () => {
  for (const [id, words] of Object.entries(COURSE_INTERFACE)) {
    assert.ok(courseById(id), `${id} is not a course`);
    assert.notEqual(id, DEFAULT_COURSE.id, "the default course IS the dictionary");
    const paths = overlayPaths(words.en).sort();
    for (const locale of LOCALES) {
      const own = words[locale];
      assert.ok(own, `${id} has no words in ${locale}`);
      assert.deepEqual(overlayFaults(RAW[locale], own), [], `${id} ${locale}`);
      assert.deepEqual(overlayPaths(own).sort(), paths, `${id} ${locale} replaces other entries than en`);
    }
  }
});

test("a course from zero reads its own words; the default course reads the dictionary as it was", () => {
  const french = COURSES.find((c) => c.id === "fr-ch")!;
  assert.equal(getDictionary("fr", french).situationRun.follow.german, "En anglais");
  assert.match(getDictionary("en", french).footer.tagline, /Swiss French/);
  assert.equal(getDictionary("en", DEFAULT_COURSE).situationRun.follow.german, en.situationRun.follow.german);
  assert.doesNotMatch(getDictionary("it", french).situationRun.turn.speakNote, /dialett/);
});

test("a course's own Swiss German words pass Heidi's own dialect gate, as the dictionary's do", async () => {
  const { check } = await import("../variety/check.ts");
  const { ZURICH_GERMAN } = await import("../variety/packs/gsw-zh.ts");
  const failures: string[] = [];
  for (const [id, words] of Object.entries(COURSE_INTERFACE)) {
    const own = words.gsw as Record<string, unknown>;
    for (const path of overlayPaths(own)) {
      // The chat's example messages are lines of the taught language, not Swiss German.
      if (path === "chat.examples") continue;
      const text = path.split(".").reduce<unknown>((v, k) => (v as Record<string, unknown>)[k], own);
      if (typeof text !== "string") continue;
      // A word inside «…» is the taught language's, quoted.
      const bare = text.replace(/«[^»]*»/g, "«»");
      const findings = check(bare, ZURICH_GERMAN, "dispreferred").findings;
      if (findings.length > 0) failures.push(`${id} ${path}: ${findings.map((f) => f.form).join(", ")}`);
    }
  }
  assert.deepEqual(failures, []);
});
