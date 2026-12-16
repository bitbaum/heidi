import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES, DEFAULT_COURSE } from "./registry.ts";
import { packOf } from "../variety/active.ts";
import { situationsFor } from "../situations/active.ts";
import { courseDictionary } from "./words.ts";
import { LOCALES } from "../i18n/locales.ts";

/**
 * A course entered from zero names its own scenes and domains: none of its
 * titles or descriptions may be the Zurich course's (walked 2026-12-16 on
 * `/fr` and `/it`: «Le quotidien à Zurich», «Gipfeli, Weggli, Zopf», «La
 * séance se tient en bon allemand», the canton of Zurich's kindergarten
 * vote). The words below are the ones that gave it away.
 */
const ZURICH = /Zurich|Zürich|Zurigo|Turitg|Züri|Цюрих|Gipfeli|Weggli|Mundart|dialect|Dialekt|Dialäkt|dialett|диалект|Hochdeutsch|Hochdütsch|Standard German|allemand standard|bon allemand|tedesco standard|tudestg standard/iu;

test("a course from zero names its scenes and domains without the Zurich course's words", () => {
  for (const course of COURSES.filter((c) => c.id !== DEFAULT_COURSE.id && c.entry === "zero" && c.id !== "de-ch")) {
    const packs = situationsFor(packOf(course));
    for (const locale of LOCALES) {
      const t = courseDictionary(locale, course, packs).situations;
      const scenes = t.scenes as Record<string, { title: string; scene?: string } | undefined>;
      const domains = t.domains as Record<string, { title: string; lead?: string } | undefined>;
      for (const pack of packs) {
        const d = domains[pack.id];
        assert.doesNotMatch(`${d?.title} ${d?.lead ?? ""}`, ZURICH, `${course.id} ${locale}: domain ${pack.id}`);
        for (const scene of pack.situations) {
          const w = scenes[scene.id];
          assert.doesNotMatch(`${w?.title} ${w?.scene ?? ""}`, ZURICH, `${course.id} ${locale}: scene ${scene.id}`);
        }
      }
    }
  }
});

test("a course's own Swiss German titles pass Heidi's own dialect gate, as the dictionary's do", async () => {
  const { check } = await import("../variety/check.ts");
  const { ZURICH_GERMAN } = await import("../variety/packs/gsw-zh.ts");
  const failures: string[] = [];
  for (const course of COURSES.filter((c) => c.id !== DEFAULT_COURSE.id)) {
    for (const pack of situationsFor(packOf(course))) {
      const own = [pack.words?.gsw, ...pack.situations.map((s) => s.words?.gsw)].filter((w) => w !== undefined);
      for (const words of own) {
        for (const text of Object.values(words)) {
          // A word inside «…» is the taught language's, quoted.
          const findings = check(text.replace(/«[^»]*»/g, "«»"), ZURICH_GERMAN, "dispreferred").findings;
          if (findings.length > 0) failures.push(`${course.id} ${pack.id}: ${findings.map((f) => f.form).join(", ")} — ${text.slice(0, 60)}`);
        }
      }
    }
  }
  assert.deepEqual(failures, []);
});
