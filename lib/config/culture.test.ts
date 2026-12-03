import { test } from "node:test";
import assert from "node:assert/strict";
import { CELLS, ITEMS } from "../dialects/register.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { ROUTES } from "../i18n/routes.ts";
import { CONVENTION_IDS } from "../situations/conventions.ts";
import { SCENES } from "../situations/display.ts";
import { CULTURE_SCENES, CULTURE_WORDS } from "./culture.ts";

test("every scene the culture page lists exists, once, with its words in every language", () => {
  assert.equal(new Set(CULTURE_SCENES).size, CULTURE_SCENES.length);
  for (const id of CULTURE_SCENES) {
    assert.ok(SCENES.some((scene) => scene.id === id), `no scene «${id}»`);
    for (const locale of LOCALES) {
      const words = (getDictionary(locale).situations.scenes as Record<string, { title: string; scene: string } | undefined>)[id];
      assert.ok(words?.title && words.scene, `${locale}: no words for «${id}»`);
    }
  }
});

test("every word it compares is a row of the dialect register that shows more than one form", () => {
  for (const item of CULTURE_WORDS) {
    assert.ok(ITEMS.includes(item), `«${item}» is no register item`);
    const forms = new Set(CELLS.filter((cell) => cell.item === item && cell.form !== null).map((cell) => cell.form));
    assert.ok(forms.size > 1, `«${item}» has one form everywhere: nothing to show`);
    for (const locale of LOCALES) {
      assert.ok((getDictionary(locale).dialects.items as Record<string, string | undefined>)[item], `${locale}: no name for «${item}»`);
    }
  }
});

test("the page has something to say: at least one convention, and it is in the menu", () => {
  assert.ok(CONVENTION_IDS.length > 0);
  const route = ROUTES.find((r) => r.key === "culture");
  assert.equal(route?.segment, "culture");
  assert.equal(route?.group, "learn");
});
