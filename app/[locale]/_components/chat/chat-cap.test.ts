import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { capOf, capOfSentence } from "./chat-cap-kind.ts";
import { threadLabels } from "./workspace-words.ts";
import { getDictionary } from "../../../../lib/i18n/index.ts";
import { LOCALES } from "../../../../lib/i18n/locales.ts";

test("the free allowance's caps are read as caps; every other failure stays a failure", () => {
  for (const kind of ["guest", "limit", "paused", "crowded"]) assert.equal(capOf(kind), kind);
  for (const kind of ["failed", "unreachable", "blind", "unconfigured", undefined, 3]) assert.equal(capOf(kind), null);
});

test("the dock tells a cap by the dictionary's own sentence, in every language", () => {
  for (const locale of LOCALES) {
    const t = getDictionary(locale).chat;
    assert.equal(capOfSentence(t.guest.limit, t), "guest", locale);
    assert.equal(capOfSentence(t.dailyLimit, t), "limit", locale);
    assert.equal(capOfSentence(t.caps.paused, t), "paused", locale);
    assert.equal(capOfSentence(t.caps.crowded, t), "crowded", locale);
    assert.equal(capOfSentence(t.failed, t), null, locale);
  }
});

test("an unanswered question is said in the page's language, never chatkit's English default", () => {
  for (const locale of LOCALES) {
    const dict = getDictionary(locale);
    const labels = threadLabels(dict.chat, dict.voice);
    assert.equal(labels.unanswered, dict.chat.unanswered, locale);
    assert.doesNotMatch(labels.unanswered ?? "", /page closed/i, locale);
  }
});

test("beside a cap card, chatkit's red failure line and its actions are hidden, except Retry while the free models are only taken for now", () => {
  const css = readFileSync(new URL("../../../globals.css", import.meta.url), "utf8");
  assert.match(css, /\.ck-turn:has\(\[data-chat-cap\]\) > \.ck-failed/);
  assert.match(css, /\.ck-turn:has\(\[data-chat-cap\]\):not\(:has\(\[data-chat-cap="crowded"\]\)\) > \.ck-turn-actions/);
});
