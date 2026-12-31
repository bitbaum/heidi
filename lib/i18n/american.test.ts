import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "./index.ts";
import { britishIn } from "./american.ts";
import { INDUSTRY_OFFERS } from "../config/industry-offers/index.ts";
import { HELP } from "../config/help.ts";
import { PAPER } from "../config/paper.ts";
import { ROADMAP } from "../config/roadmap.ts";
import { POST_WORDS } from "../config/post-words.ts";
import { SECTOR_PAGE, SECTORS } from "../config/sectors.ts";
import { QUESTIONS } from "../exams/citizenship/questions.ts";
import { EXAM_WORDS } from "../exams/words.ts";
import { MOMENT_DOMAINS, MOMENT_PATHS, MOMENTS } from "../situations/moments/index.ts";

/** Every text under a value; `only` keeps the English cell of a record that has one per language. */
function* texts(value: unknown, at: string): Generator<[string, string]> {
  if (typeof value === "string") yield [at, value];
  else if (Array.isArray(value)) for (const [i, item] of value.entries()) yield* texts(item, `${at}.${i}`);
  else if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if ("en" in record && "de" in record) yield* texts(record.en, `${at}.en`);
    // An id, an address or a page's segment is not prose.
    else for (const [key, item] of Object.entries(record)) if (!/^(id|ids|lessons|segment|href|url|source|domain|needs|industries|scenes|courseScenes|check|proof)$/.test(key)) yield* texts(item, `${at}.${key}`);
  }
}

test("the site's English is spelled the American way", () => {
  const read = { dictionary: getDictionary("en"), HELP, PAPER, ROADMAP, POSTS: POST_WORDS.en, SECTORS, SECTOR_PAGE, INDUSTRY_OFFERS, QUESTIONS, EXAMS: EXAM_WORDS.en, MOMENTS, MOMENT_DOMAINS, MOMENT_PATHS };
  const found = [...texts(read, "")].flatMap(([at, text]) => britishIn(text).map((word) => `${at}: «${word}» in «${text.slice(0, 90)}»`));
  assert.deepEqual(found, []);
});

test("a word is found in any case and an address is left alone", () => {
  assert.deepEqual(britishIn("Practise with your neighbours at /en/organisations, {practise}"), ["Practise", "neighbours"]);
});
