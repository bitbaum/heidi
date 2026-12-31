import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES } from "../course/registry.ts";
import { packOf } from "../variety/active.ts";
import { getDictionary } from "./index.ts";
import { LOCALES } from "./locales.ts";

/** The vocabulary page falls back to the id, so a German reader of the English course read «work» between «Verben» and «Alltag» (live, 2026-12-31). */
test("every group a course's words are in has a name in every interface language", () => {
  const missing: string[] = [];
  for (const course of COURSES)
    for (const group of new Set((packOf(course).vocabulary ?? []).map((word) => word.group)))
      for (const locale of LOCALES)
        if (!(getDictionary(locale).vocabulary.groups as Record<string, string | undefined>)[group]?.trim()) missing.push(`${course.id}: ${group} in ${locale}`);
  assert.deepEqual(missing, []);
});
