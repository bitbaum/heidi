import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { brand } from "./brand.ts";
import { HELP, HELP_CONTACT, HELP_LEAD } from "./help.ts";

const said = [...HELP.flatMap((e) => [e.q, e.a, ...(e.link ? [e.link.words] : [])]), HELP_LEAD, HELP_CONTACT.de, HELP_CONTACT.en];

test("every question has its own id, and every link leads to a page", () => {
  assert.equal(new Set(HELP.map((e) => e.id)).size, HELP.length);
  for (const { link } of HELP) if (link) assert.ok(existsSync(`app/[locale]/${link.segment}/page.tsx`), link.segment);
});

test("the two counts are filled from the caps, never typed", () => {
  const account = HELP.find((e) => e.id === "account")!;
  for (const lang of ["de", "en"] as const) assert.match(account.a[lang], /\{guest\}.*\{daily\}/);
  for (const text of said.flatMap((t) => Object.values(t))) assert.doesNotMatch(text, /\d/, "a number in the help text has no owner");
  const page = readFileSync("app/[locale]/help/page.tsx", "utf8");
  assert.match(page, /guestTurns\(\)/);
  assert.match(page, /freeDaily/);
});

test("the name is the brand's, never typed", () => {
  for (const text of said.flatMap((t) => Object.values(t))) assert.doesNotMatch(text, new RegExp(brand.name));
});

test("German is written as in Switzerland", () => {
  for (const text of said.flatMap((t) => Object.values(t))) assert.doesNotMatch(text, /ß/);
});
