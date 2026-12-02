import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { getDictionary } from "./index.ts";
import { LOCALES } from "./locales.ts";

/**
 * A situation run PRINTS its lines; nothing plays them. No recording of them
 * exists, and HEIDI.md §6 allows dialect audio only from a recorded person,
 * never a device voice. A step labelled «Listening» with nothing to hear was
 * reported as broken (2026-12-02), so the run says what the step is:
 * understanding a line.
 *
 * If a run step ever plays a real recording, this test fails on purpose:
 * then the words may say "hear" again.
 */
const HEARING = /hör|ghör|listen|hear|écout|entend|ascolt|sent|tadl|aud|слуш|слыш|zuelos/i;
const STEPS = ["follow-step.tsx", "situation-run.tsx"].map((file) =>
  readFileSync(fileURLToPath(new URL(`../../app/[locale]/_components/situations/run/${file}`, import.meta.url)), "utf8"),
);

test("no run step plays anything", () => {
  for (const code of STEPS) {
    assert.doesNotMatch(code, /<audio|new Audio\(|<Speak\b|speechSynthesis/);
  }
});

test("so no run label says the line is heard, in any language", () => {
  for (const locale of LOCALES) {
    const run = getDictionary(locale).situationRun;
    for (const [key, text] of [
      ["follow.title", run.follow.title],
      ["turn.after", run.turn.after],
      ["brief.parts", run.brief.parts],
    ] as const) {
      assert.doesNotMatch(text.replace(/\{\w+\}/g, ""), HEARING, `${locale} ${key}: «${text}»`);
    }
  }
});
