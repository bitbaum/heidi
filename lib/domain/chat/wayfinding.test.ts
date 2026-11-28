import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTES } from "../../i18n/routes.ts";
import { MAX_WAYS, pagesFor } from "./wayfinding.ts";

test("a question about practising, listening or the price names the page", () => {
  assert.deepEqual(pagesFor("How can I practise this?"), ["practice"]);
  assert.deepEqual(pagesFor("Wo kann ich das üben?"), ["practice"]);
  assert.deepEqual(pagesFor("Gibt es Podcasts zum Zuhören?"), ["listen"]);
  assert.deepEqual(pagesFor("Was kostet Heidi?"), ["pass"]);
  assert.deepEqual(pagesFor("Есть упражнения?"), ["practice"]);
  assert.deepEqual(pagesFor("Explain the grammar and give me exercises"), ["practice", "grammar"]);
});

test("an ordinary question names none, and never more than the limit", () => {
  assert.deepEqual(pagesFor("Was heisst Grüezi?"), []);
  assert.deepEqual(pagesFor(undefined), []);
  assert.ok(pagesFor("practice situations vocabulary grammar listening speaking price").length <= MAX_WAYS);
});

test("every page named is a real route", () => {
  const known = new Set(ROUTES.map((r) => r.key));
  for (const key of pagesFor("practice situations vocabulary grammar listening speaking price")) assert.ok(known.has(key));
  for (const key of ["practice", "situations", "vocabulary", "grammar", "listen", "speaking", "pass"] as const) assert.ok(known.has(key), key);
});
