/**
 * Heidi's languages on the fleet package (`@bitbaum/langkit`), with nothing a
 * visitor sees changed. Each test pins one thing that used to be written here
 * by hand to the value it had.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkMessages, formatProblems } from "@bitbaum/langkit/check";
import { toIcu } from "@bitbaum/langkit/migrate";
import { de } from "./dictionaries/de.ts";
import { en } from "./dictionaries/en.ts";
import { fr } from "./dictionaries/fr.ts";
import { gsw } from "./dictionaries/gsw.ts";
import { it as italian } from "./dictionaries/it.ts";
import { rm } from "./dictionaries/rm.ts";
import { ru } from "./dictionaries/ru.ts";
import { LOCALE_NAMES, LOCALE_TAGS, negotiate } from "./locales.ts";

test("each language keeps the name it had", () => {
  assert.deepEqual(LOCALE_NAMES, {
    de: "Deutsch",
    gsw: "Schwiizerdütsch",
    fr: "Français",
    it: "Italiano",
    rm: "Rumantsch",
    en: "English",
    ru: "Русский",
  });
});

test("dates and plurals keep the Swiss tags they had", () => {
  assert.deepEqual(LOCALE_TAGS, {
    de: "de-CH",
    gsw: "gsw-CH",
    fr: "fr-CH",
    it: "it-CH",
    rm: "rm-CH",
    en: "en",
    ru: "ru",
  });
});

/** The guess as it was written here until langkit, kept to compare against. */
function before(header: string | null): string {
  if (!header) return "de";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: (tag ?? "").trim().toLowerCase(), q: q ? Number(q) : 1 };
    })
    .filter((entry) => entry.tag.length > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of ranked) {
    const base = tag.split("-")[0] ?? "";
    if (
      (["de", "gsw", "fr", "it", "rm", "en", "ru"] as string[]).includes(base)
    )
      return base;
  }
  return "de";
}

test("the browser guess answers as before for what browsers send", () => {
  const headers = [
    null,
    "",
    "de-CH,de;q=0.9,en;q=0.8",
    "gsw-CH,gsw;q=0.9,de;q=0.8",
    "fr-CH,fr;q=0.9,en-US;q=0.8,en;q=0.7",
    "it-IT,it;q=0.9",
    "rm-CH",
    "en-GB,en-US;q=0.9,en;q=0.8",
    "ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7",
    "uk-UA,uk;q=0.9,ru;q=0.8,en;q=0.7",
    "es-ES,es;q=0.9",
    "pt-BR,pt;q=0.9,en;q=0.8",
    "zh-CN,zh;q=0.9",
    "en;q=0.2,it;q=0.9",
    "tr-TR,tr;q=0.9,de;q=0.8",
    "ar,en;q=0.5",
    "DE-ch",
    "fr,de",
    "en-US",
  ];
  for (const header of headers)
    assert.equal(negotiate(header), before(header), String(header));
});

test("…and is right where the old guess was not", () => {
  // `q=0` means "not this language"; the old guess could still pick it.
  assert.equal(before("fr;q=0,ru;q=0.5"), "ru");
  assert.equal(before("ru;q=0"), "ru");
  assert.equal(negotiate("ru;q=0"), "de");
  // A space before `q=` (allowed by HTTP) hid every language from the old
  // guess, so an Italian reader got German.
  assert.equal(before("en; q=0.1, it; q=0.9"), "de");
  assert.equal(negotiate("en; q=0.1, it; q=0.9"), "it");
});

test("every dictionary says what German says: keys, placeholders, Swiss spelling", () => {
  const all = { de, en, fr, gsw, it: italian, rm, ru };
  const tables = Object.fromEntries(
    Object.entries(all).map(([locale, dictionary]) => [
      locale,
      toIcu(dictionary as unknown as Record<string, unknown>).messages,
    ]),
  );
  const result = checkMessages({ source: "de", tables, swiss: ["de", "gsw"] });
  assert.ok(result.ok, formatProblems(result));
});
