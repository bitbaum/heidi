import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";

/**
 * «Say: Where are the carrots?» with Zurich German switched on was taken for
 * Standard German (QA, 2026-12-02). The panel now says which language to
 * speak, in every language, beside a task, and only where there is a choice.
 */
const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");

test("every language says which variety to speak, with the variety's name in it", () => {
  for (const locale of LOCALES) {
    // `{chosen}`, not `{variety}`: the variety picked for this take, which may
    // be the bridge language, not the course (`lib/i18n/course-words.ts` fills
    // `{variety}` with the course's name before the panel ever sees it).
    assert.match(getDictionary(locale).speaking.taskIn, /\{chosen\}/, locale);
  }
});

test("the task panel prints it under a say-task, and the practice screen names the chosen variety", () => {
  const panel = read("../../../app/[locale]/_components/speaking/task-panel.tsx");
  assert.match(panel, /task\.kind === "say" && variety[\s\S]*fill\(t\.taskIn, \{ chosen: variety \}\)/);
  const practice = read("../../../app/[locale]/_components/speaking/speaking-practice.tsx");
  assert.match(practice, /variety=\{take\.varieties\.length > 1/);
  assert.match(practice, /take\.varietyId === "bridge" \? t\.varietyBridge/);
});
