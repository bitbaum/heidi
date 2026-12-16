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
