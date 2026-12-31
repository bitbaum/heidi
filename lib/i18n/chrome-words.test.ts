import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromeWords } from "./chrome-words.ts";
import { getDictionary } from "./index.ts";
import { LOCALES } from "./locales.ts";

/** What the frame may weigh, uncompressed. The whole dictionary is six times that. */
const MOST = 70_000;

test("the words every page carries stay a small part of the dictionary", () => {
  for (const locale of LOCALES) {
    const size = JSON.stringify(chromeWords(getDictionary(locale))).length;
    assert.ok(size < MOST, `${locale}: ${size} characters on every page`);
  }
  const dict = getDictionary("de");
  assert.equal(chromeWords(dict), chromeWords(dict), "sent twice by the layout and the page");
});

test("no Client Component takes the whole dictionary", () => {
  const app = fileURLToPath(new URL("../../app/", import.meta.url));
  const taking = readdirSync(app, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .filter((file) => {
      const source = readFileSync(app + file, "utf8");
      return /^["']use client["']/.test(source) && /\bdict\??: Dictionary\b(?!\[)/.test(source);
    });
  assert.deepEqual(taking, []);
});
