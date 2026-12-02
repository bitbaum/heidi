import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkedForms } from "./checked.ts";

const ok = (text: string) => ({ label: "x", english: "", text, clean: true, flags: [] as string[] });

test("(a) Zurich lines that passed, nothing flagged: no line", () => {
  // The 0b5a523 regression: «Was heißt "Kommst du auch vorbei?"» with the coach lines in `dialect`.
  const a = {
    dialect: "Ja, ich chumi au!",
    dialectClean: true,
    dialectFlags: [],
    suggestions: [ok("Ja, ich chumi au!"), ok("Ja, ich bi au do.")],
  };
  assert.deepEqual(checkedForms(a), []);
  assert.deepEqual(checkedForms({ ...a, textClean: true }), []);
});

test("(b) a flagged form shows a line and names the form", () => {
  assert.deepEqual(
    checkedForms({ dialect: "Ja, ich kume au.", dialectClean: false, dialectFlags: ["kume → chume"], suggestions: [] }),
    ["kume → chume"],
  );
  assert.deepEqual(
    checkedForms({
      dialect: "", suggestions: [ok("Ja"), { ...ok("Ja, ich gang au."), clean: false, flags: ["gang"] }],
    }),
    ["gang"],
  );
  assert.deepEqual(checkedForms({ dialect: "", textClean: false, textFlags: ["nöd"], suggestions: [] }), ["nöd"]);
});

test("(c) an English-only reply: no line", () => {
  assert.deepEqual(checkedForms({ dialect: "", suggestions: [] }), []);
  assert.deepEqual(checkedForms({ dialect: "", dialectClean: true, suggestions: [{ ...ok("Their line"), variety: "bridge" }] }), []);
});

test("a form flagged twice is named once", () => {
  assert.deepEqual(
    checkedForms({ dialect: "x", dialectClean: false, dialectFlags: ["kume"], suggestions: [{ ...ok("y"), clean: false, flags: ["kume"] }] }),
    ["kume"],
  );
});

test("the answer view never renders a «nothing found» line", () => {
  const view = readFileSync(new URL("../../../app/[locale]/_components/chat/answer-view.tsx", import.meta.url), "utf8");
  assert.match(view, /checkedForms\(a\)/);
  assert.doesNotMatch(view, /checkedNote/);
  for (const locale of ["de", "en", "fr", "gsw", "it", "rm", "ru"]) {
    const dict = readFileSync(new URL(`../../i18n/dictionaries/${locale}.ts`, import.meta.url), "utf8");
    assert.doesNotMatch(dict, /checkedNote/, `${locale} still carries the «found none» string`);
  }
});
