import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary, LOCALES } from "../../../../lib/i18n/index.ts";
import { chatAppLabels, chatStarters, threadLabels } from "./workspace-words.ts";

test("every label handed to the chat app is a real string, in every language", () => {
  for (const locale of LOCALES) {
    const dict = getDictionary(locale);
    const labels = { ...chatAppLabels(dict.chat), ...threadLabels(dict.chat, dict.voice) } as Record<string, unknown>;
    for (const [name, value] of Object.entries(labels)) {
      const said =
        typeof value === "function"
          ? [(value as (x: string) => string)("Velo")]
          : typeof value === "string"
            ? [value]
            : Array.isArray(value)
              ? (value as unknown[])
              : Object.values(value as object);
      assert.ok(said.length > 0, `${locale}: ${name} is empty`);
      for (const text of said) assert.ok(typeof text === "string" && text.trim().length > 0, `${locale}: ${name} has no words`);
    }
  }
});

test("a label that names something puts the name in the sentence", () => {
  const labels = chatAppLabels(getDictionary("de").chat);
  assert.match(labels.noMatch!("Znüni"), /Znüni/);
  assert.match(labels.chatActions!("Mein Chat"), /Mein Chat/);
  assert.match(labels.unqueue!("Hoi"), /Hoi/);
});

test("starters: the pack's line first and marked with its language, requests to write something last", () => {
  const examples = getDictionary("en").chat.examples;
  const starters = chatStarters(examples, "Chunnsch au?", "gsw-u-sd-chzh");
  assert.deepEqual(starters[0], { text: "Chunnsch au?", label: "«Chunnsch au?»", lang: "gsw-u-sd-chzh" });
  assert.equal(starters.length, examples.length + 1);
  // Sorted, not reshuffled: every request to write something comes after everything else.
  const ordered = chatStarters([{ kind: "compose", text: "write" }, { kind: "understand", text: "read" }] as never, undefined, "x");
  assert.deepEqual(ordered, ["read", "write"]);
  assert.equal(chatStarters(examples, undefined, "x").length, examples.length);
});
