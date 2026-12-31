import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary, LOCALES } from "../../../../lib/i18n/index.ts";
import { chatAppLabels, chatStarters, threadLabels } from "./workspace-words.ts";
import { untranslatedLabels } from "@bitbaum/chatkit/react";
import { composerLabels } from "./composer-labels.ts";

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

/**
 * A label Heidi does not give is drawn in the chat package's English, in every
 * language: «Queue a message…» stood in the German chat while an answer ran
 * (seen live 2026-12-26). So every label the package has is given here, or
 * listed below with the reason it is never shown.
 */
const NOT_SHOWN = {
  // Heidi's turns carry no thinking trace, and no named agents,
  // and a sent message is neither edited nor kept in versions (no `onEdit`, no `onVersion`).
  thread: [
    "thoughtFor",
    "thought",
    "agent",
    "onBehalfOf",
    "edit",
    "editSend",
    "editCancel",
    "versions",
    "previousVersion",
    "nextVersion",
  ],
  // The whole chat is not shared from its menu (no `onShare`) and has no full-screen button (not `expandable`),
  // nor the package's spoken conversation (no `talk`).
  app: ["share", "expand", "collapse", "talk"],
} as const;

test("every label the chat package can show is given in Heidi's words", () => {
  const dict = getDictionary("de");
  // The rule is the package's (`untranslatedLabels`, chatkit 0.65): what is missing would be said in English.
  const { missing, stale } = untranslatedLabels(
    { thread: threadLabels(dict.chat, dict.voice), app: chatAppLabels(dict.chat), composer: composerLabels(dict.chat, dict.model) },
    NOT_SHOWN,
  );
  assert.deepEqual(missing, {}, "the package would say these in English");
  assert.deepEqual(stale, {}, "listed as not shown, but given or gone");
});

test("the box's words are real strings in every language", () => {
  for (const locale of LOCALES) {
    const dict = getDictionary(locale);
    const labels = composerLabels(dict.chat, dict.model);
    for (const key of ["send", "stop", "queue", "retryTake", "attach", "voice"] as const)
      assert.ok(typeof labels[key] === "string" && labels[key]!.trim().length > 0, `${locale}: ${key}`);
  }
});

test("near a holiday, writing to someone is the first starter, and it sends the prompt", () => {
  const starters = chatStarters([{ kind: "compose", text: "write" }] as never, undefined, "x", { title: "New Year: someone to write to?", prompt: "Help me write…" });
  assert.deepEqual(starters[0], { label: "New Year: someone to write to?", text: "Help me write…" });
  assert.equal(starters.length, 2);
});
