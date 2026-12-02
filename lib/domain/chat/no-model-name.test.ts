import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * The defect this file exists for: the line under every chat answer ended in
 * «· Gpt Oss 120B» — the serving model's identifier, tidied up and shown to a
 * learner. The model is still stored with the answer; what is checked here is
 * that the two learner-facing surfaces that printed it do not.
 *
 * A source check, in the shape `voice/wired.test.ts` uses. The own-key sheet
 * is not covered on purpose: there the learner typed the name themselves.
 */
const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");

test("the chat answer's provenance line names the check, not the model", () => {
  const view = read("../../../app/[locale]/_components/chat/answer-view.tsx");
  assert.match(view, /\{claim === "clean" \? t\.checkedNote : t\.checkedFlagged\}\s*<\/p>/, "the provenance line carries something after the check");
  assert.doesNotMatch(view, /\ba(nswer)?\.model\b/, "the answer view reads the model that answered");
});

test("a listening lesson says a language model wrote its questions, not which", () => {
  const lesson = read("../../../app/[locale]/_components/channels/video-lesson.tsx");
  assert.doesNotMatch(lesson, /\(questions\.model\)|model: /, "the lesson prints the model that wrote the questions");
  for (const locale of ["de", "en", "fr", "gsw", "it", "rm", "ru"]) {
    const line = read(`../../i18n/dictionaries/${locale}.ts`).match(/writtenBy: "([^"]+)"/)?.[1];
    assert.ok(line, `${locale} has no writtenBy`);
    assert.ok(!line.includes("{"), `${locale}: writtenBy still has a slot for a model name`);
  }
});
