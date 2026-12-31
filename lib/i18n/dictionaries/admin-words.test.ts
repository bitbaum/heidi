import { test } from "node:test";
import assert from "node:assert/strict";
import { CATALOGUE } from "../../course/catalogue.ts";
import { ADMIN_LANGS } from "../admin-lang.ts";
import { courseNotes } from "./course-notes.ts";

/**
 * Every table of the back office's words, in every language it is written in:
 * the same keys as English, none empty, and no English left in the Russian.
 * A new table is one row here.
 */
const TABLES: readonly { file: string; name: string }[] = [
  { file: "operator.ts", name: "OPERATOR_WORDS" },
  { file: "operator-investors.ts", name: "INVESTOR_WORDS" },
  { file: "digest.ts", name: "DIGEST_WORDS" },
  { file: "promote.ts", name: "PROMOTE_WORDS" },
  { file: "crm.ts", name: "CRM_WORDS" },
  { file: "sales.ts", name: "SALES_WORDS" },
  { file: "../../../app/[locale]/owner/words.ts", name: "OWNER_WORDS" },
  { file: "../../../app/[locale]/owner/tool-words.ts", name: "TOOL_WORDS" },
  { file: "metrics.ts", name: "EXPLAIN_WORDS" },
  { file: "metrics-board.ts", name: "SHARING_WORDS" },
];

/** What is the same in Russian on purpose: names, a line in the dialect, and texts sent to people who read another language. */
const SAME = new Set([
  "LinkedIn",
  "Stammtisch",
  "Stripe",
  "Wo isch de Bahnhof?", // an example of the dialect
]);
/** Ready messages in the language of whoever receives them. */
const SENT = new Set(["help.record.subject", "help.record.text", "help.ui.subject", "help.ui.text", "subject", "message"]);

type Leaf = { path: string; value: string | ((...args: never[]) => unknown) };

function leaves(value: unknown, path = ""): Leaf[] {
  if (typeof value === "string" || typeof value === "function") return [{ path, value } as Leaf];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [];
}

const kind = (l: Leaf) => `${l.path}: ${typeof l.value}`;

for (const { file, name } of TABLES) {
  test(`${name}: every language has the words English has, none of them left out`, async () => {
    const table = ((await import(new URL(file, import.meta.url).href)) as Record<string, unknown>)[name] as Record<string, unknown> | undefined;
    assert.ok(table, `${file} does not export ${name}`);
    assert.deepEqual(Object.keys(table).sort(), [...ADMIN_LANGS].sort(), `${name}: not the back office's languages`);
    const english = leaves(table.en);
    const said = new Map(english.map((l) => [l.path, l.value]));
    assert.ok(english.length > 0);
    for (const lang of ADMIN_LANGS) {
      const words = leaves(table[lang]);
      assert.deepEqual(words.map(kind).sort(), english.map(kind).sort(), `${name}.${lang}: not the same words as English`);
      // A field that needs no explanation is empty in every language; one that is empty in this language alone was forgotten.
      const empty = words.filter((l) => typeof l.value === "string" && !l.value.trim() && said.get(l.path) !== "").map((l) => l.path);
      assert.deepEqual(empty, [], `${name}.${lang}: empty`);
      const slots = (text: unknown) => (typeof text === "string" ? [...new Set(text.match(/\{\w+\}/gu) ?? [])].sort() : []);
      for (const l of words) assert.deepEqual(slots(l.value), slots(said.get(l.path)), `${name}.${lang} ${l.path}: not the same {placeholders}`);
    }
  });

  test(`${name}: the Russian is Russian`, async () => {
    const table = ((await import(new URL(file, import.meta.url).href)) as Record<string, Record<string, unknown>>)[name]!;
    const english = new Map(leaves(table.en).map((l) => [l.path, l.value]));
    const left: string[] = [];
    for (const { path, value } of leaves(table.ru)) {
      if (SENT.has(path)) continue;
      if (typeof value === "string") {
        if (value === english.get(path) && /\p{L}/u.test(value) && !SAME.has(value)) left.push(`${path}: ${value}`);
        continue;
      }
      // A sentence with a count in it is read at 1, 2 and 5: the three Russian forms.
      for (const n of [1, 2, 5]) {
        for (const { path: at, value: text } of leaves(value(...(Array(value.length).fill(n) as never[])), path)) {
          if (typeof text !== "string" || !/\p{Script=Cyrillic}/u.test(text) || /undefined|NaN|\[object/u.test(text)) left.push(`${at}(${n}): ${String(text)}`);
        }
      }
    }
    assert.deepEqual(left, []);
  });
}

test("what is open about a course is said in every language of the back office", () => {
  for (const course of CATALOGUE)
    for (const lang of ADMIN_LANGS) {
      const notes = courseNotes(lang, course.id);
      assert.equal(notes.open.length, course.open.length, `${course.id} ${lang}`);
      if (lang !== "en") assert.notEqual(notes, course, `${course.id}: not written in ${lang}`);
    }
});
