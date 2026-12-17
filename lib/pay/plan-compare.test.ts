import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMPARE_ROWS, compareRows, yearSaving, type Deployment } from "./plan-compare.ts";

const OFF: Deployment = { plusModel: false, maxModel: false, recordings: false, serverVoice: true, freeDictationDaily: 10, stammtischFactor: 3 };
const row = (rows: ReturnType<typeof compareRows>, id: (typeof COMPARE_ROWS)[number]) => rows.find((r) => r.id === id)!.cells;

test("every number in the table is read from the caps: 100 / 300 / 900 questions, 20 and 60 minutes, a weekly review on Max", () => {
  const rows = compareRows({}, OFF);
  assert.deepEqual(rows.map((r) => r.id), [...COMPARE_ROWS]);
  assert.deepEqual(row(rows, "questions"), { free: { kind: "perDay", n: 100 }, plus: { kind: "perDay", n: 300 }, max: { kind: "perDay", n: 900 } });
  assert.deepEqual(row(rows, "voice"), { free: { kind: "browserVoice" }, plus: { kind: "minutes", n: 20 }, max: { kind: "minutes", n: 60 } });
  // With the paid server voice switched off (the owner's no-spend rule), its minutes are promised, not there.
  assert.deepEqual(row(compareRows({}, { ...OFF, serverVoice: false }), "voice"), { free: { kind: "browserVoice" }, plus: { kind: "soon" }, max: { kind: "soon" } });
  // Plus never gets fewer dictations in 30 days than Free does (10 a day): 300, not 200 (`caps.ts`).
  assert.deepEqual(row(rows, "dictation"), { free: { kind: "perDay", n: 10 }, plus: { kind: "perBlock", n: 300 }, max: { kind: "perBlock", n: 600 } });
  assert.deepEqual(row(rows, "review"), { free: { kind: "everyDays", days: 30 }, plus: { kind: "everyDays", days: 30 }, max: { kind: "everyDays", days: 7 } });
  assert.deepEqual(row(rows, "stammtisch").plus, { kind: "times", factor: 3 });
  // A changed cap changes the table.
  assert.deepEqual(row(compareRows({ HEIDI_CAP_FREE_DAILY: "50" }, OFF), "questions").free, { kind: "perDay", n: 50 });
});

test("what is not there yet is «soon», never included: the paid models and the native recordings", () => {
  const rows = compareRows({}, OFF);
  assert.deepEqual(row(rows, "model"), { free: { kind: "no" }, plus: { kind: "soon" }, max: { kind: "soon" } });
  assert.deepEqual(row(rows, "strong"), { free: { kind: "no" }, plus: { kind: "no" }, max: { kind: "soon" } });
  assert.deepEqual(row(rows, "recordings").max, { kind: "soon" });
  const on = compareRows({}, { ...OFF, plusModel: true, maxModel: true });
  assert.deepEqual(row(on, "model").plus, { kind: "yes" });
  assert.deepEqual(row(on, "strong").max, { kind: "yes" });
});

test("a cap of 0 is said in words; the table never prints a count of nothing", () => {
  assert.deepEqual(row(compareRows({ HEIDI_CAP_FREE_DAILY: "0" }, OFF), "questions").free, { kind: "uncounted" });
});

test("a year against twelve months, rounded down: 79 against 9 a month saves 26 % (26.85), 129 against 15 saves 28 % (28.33)", () => {
  assert.equal(yearSaving(900, 7900), 26, "never a percent more than the price gives");
  assert.equal(yearSaving(1500, 12900), 28);
  // Down, not to the nearest: 29.9 % is 29. And a whole percent stays whole.
  assert.equal(yearSaving(1000, 8412), 29);
  assert.equal(yearSaving(1000, 8400), 30);
  assert.equal(yearSaving(900, 10799), null, "a saving under one percent is not named");
  assert.equal(yearSaving(900, 10800), null);
  assert.equal(yearSaving(undefined, 7900), null);
});

test("no language says «unlimited» or counts tokens on the plans page", () => {
  for (const locale of ["de", "en", "fr", "it", "rm", "ru", "gsw"]) {
    const code = readFileSync(new URL(`../i18n/dictionaries/${locale}.ts`, import.meta.url), "utf8");
    const from = code.indexOf("\n  plans: {");
    const to = code.indexOf("\n  pass: {", from);
    assert.ok(from > 0 && to > from, locale);
    const found = code.slice(from, to).match(/unlimited|illimit|unbegrenzt|unbeschränkt|unbeschränggt|unlimitad|безлимит|неогранич|\btokens?\b|токен/i);
    assert.equal(found, null, `${locale}: ${found?.[0]}`);
  }
});
