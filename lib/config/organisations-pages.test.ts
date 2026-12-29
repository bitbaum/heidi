import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SELF_SEATS } from "../domain/orgs/self-start.ts";
import { fill } from "../i18n/fill.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";

const read = (path: string) => readFileSync(new URL(`../../app/[locale]/${path}`, import.meta.url), "utf8");

/**
 * What a training lead must meet first (walk, 2026-12-17): the hub said
 * neither what a pilot is nor how to ask for one until 7,800px down a phone,
 * and the plans page said nothing about seats. These hold the fix in place.
 */
test("the hub's first screen holds the pilot and one door to its form, on the same page", () => {
  const hub = read("organisations/page.tsx");
  const header = hub.slice(hub.indexOf("<PageHeader"), hub.indexOf("</PageHeader>"));
  assert.match(header, /aside=\{<PilotFacts/);
  assert.match(header, /href="#pilot"[^>]*data-org-cta/);
  assert.match(header, /\/brief`/);
  assert.match(hub, /<h2 id="pilot"/);
  assert.match(hub, /<PilotForm[\s\S]*?choices=/);
  // One filled button on the first screen: the self-service team is outlined now.
  assert.doesNotMatch(hub.slice(hub.indexOf('data-org="teams"') - 200, hub.indexOf('data-org="teams"') + 200), /bg-action/);
});

test("the plans page says who a team plan is for, what a pilot includes and how passes work, then asks for a pilot", () => {
  const plans = read("plans/page.tsx");
  const section = plans.slice(plans.indexOf('<Section id="organisations">'), plans.indexOf('{join && ('));
  for (const key of ["o.plansFor", "o.plansPilot", "o.plansPasses", "o.pilotCta"]) assert.ok(section.includes(key), key);
  assert.match(section, /organisations"\)\}#pilot/);
});

test("every language says what a pilot is in four rows and has the words for the door", () => {
  for (const locale of LOCALES) {
    const t = getDictionary(locale).organisations;
    assert.equal(t.pilotFacts.length, 4, locale);
    for (const fact of t.pilotFacts) assert.ok(fact.term.trim() && fact.body.trim(), locale);
    for (const key of ["heroTitle", "heroLead", "pilotTerms", "pilotLabel", "pilotCta", "briefLink", "plansTitle", "plansFor", "plansPilot", "plansPasses"] as const)
      assert.ok(t[key].trim(), `${locale}: ${key}`);
  }
});

/**
 * The hub said a pilot is for ten to fifteen staff while the product gives a
 * team twelve seats and every other page said so (seen on the live site,
 * 2026-12-29). The number is now the product's own, in one place.
 */
test("the hub gives a pilot the number of people the product really gives it", () => {
  const hub = read("organisations/page.tsx");
  assert.match(hub, /fill\(fact\.body, \{ seats: String\(SELF_SEATS\) \}\)/);
  for (const locale of LOCALES) {
    const [first, ...rest] = getDictionary(locale).organisations.pilotFacts;
    assert.ok(first, locale);
    assert.ok(first.body.includes("{seats}"), `${locale}: the first row names the seats: ${first.body}`);
    const shown = fill(first.body, { seats: String(SELF_SEATS) });
    assert.ok(shown.includes(String(SELF_SEATS)) && !/[{}]/.test(shown), `${locale}: ${shown}`);
    // No other number of people stands beside it: a second one is how the two came apart.
    assert.deepEqual(shown.match(/\d+/g), [String(SELF_SEATS)], `${locale}: ${shown}`);
    for (const fact of rest) assert.ok(!/[{}]/.test(fact.body), `${locale}: ${fact.body}`);
  }
});

test("the pages that write a pilot's size in words write the product's number", () => {
  // `sectors.ts` says «bis zu zwölf» and «up to twelve»: words cannot be filled in, so the number and the words change together here.
  const WORDS: Readonly<Record<number, { de: string; en: string }>> = { 12: { de: "zwölf", en: "twelve" } };
  const words = WORDS[SELF_SEATS];
  assert.ok(words, `SELF_SEATS is ${SELF_SEATS}: sectors.ts writes it in words. Change those lines and this table with it.`);
  const sectors = readFileSync(new URL("./sectors.ts", import.meta.url), "utf8");
  assert.ok(sectors.includes(`bis zu ${words.de} `), `sectors.ts no longer says «bis zu ${words.de}»`);
  assert.ok(sectors.includes(`up to ${words.en} `), `sectors.ts no longer says «up to ${words.en}»`);
});
