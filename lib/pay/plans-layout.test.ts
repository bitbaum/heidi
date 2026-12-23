import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { PASS_LIST_PRICE } from "../config/payments.ts";

/**
 * /plans: the three buttons on one line, the pass as a link, and what the
 * page no longer says.
 *
 * A LAYOUT FACT CHECKED AT THE SOURCE, and it says so: no browser runs in
 * `verify`. What is pinned is the mechanism that makes the rows equal (one
 * grid of six rows, every card a subgrid over all six, six parts in the same
 * order in every card), not a measured pixel. `audit:responsive` measures.
 */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const view = read("app/[locale]/plans/plans-view.tsx");
const page = read("app/[locale]/plans/page.tsx");

test("the three plan cards share six rows, so the buttons start on one line", () => {
  assert.match(view, /const COLUMNS = "[^"]*lg:grid-cols-3 lg:grid-rows-\[repeat\(5,auto\)_1fr\]"/);
  assert.match(view, /const CARD_ROWS = "lg:row-span-6 lg:grid lg:grid-cols-\[minmax\(0,1fr\)\] lg:grid-rows-subgrid"/);
  assert.match(view, /export const PLAN_ROWS = 6;/);
  // Every card is the one `Column`, and it draws its six parts in this order, each exactly once.
  const column = view.slice(view.indexOf("function Column("));
  const rows = [...column.matchAll(/data-plan-row="([a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(rows, ["art", "name", "price", "action", "under", "list"]);
  assert.match(column, /\$\{CARD_ROWS\}/);
  // No card is given a height by hand any more: the rows do it.
  assert.doesNotMatch(view, /min-h-\[5\.25rem\]|lg:min-h-\[4\.875rem\]|min-h-10/);
  // Three cards, all through `Column`: Free, then the two paid ones.
  assert.equal([...view.matchAll(/<Column\b/g)].length, 2, "Free once, and the paid card once for Plus and Max");
});

test("Free fills the line under its button: «Always free» where the paid plans say «Cancel anytime»", () => {
  assert.match(view, /data-plan-always-free>\s*\{alwaysFree\}/);
  assert.match(view, /data-plan-cancel>\s*\{cancelAnytime\}/);
  assert.match(page, /alwaysFree=\{t\.alwaysFree\}/);
  for (const locale of LOCALES) assert.ok(getDictionary(locale).plans.alwaysFree.trim(), locale);
});

test("the one-time pass is a link under the plans, never a fourth card, and is said with sales off", () => {
  assert.match(view, /data-plans="once-link"/);
  assert.doesNotMatch(page, /id: "pass" as const/);
  // Two other ways: a key of one's own and organisations.
  const other = page.slice(page.indexOf("other={["), page.indexOf("          >", page.indexOf("other={[")));
  assert.deepEqual([...other.matchAll(/^\s+id: "([a-z]+)",$/gm)].map((m) => m[1]), ["key", "organisations"]);
  // The section itself is not behind the sales switch; only its buy buttons are.
  assert.doesNotMatch(page, /\{offer\.on && \(\s*<div id="once"/);
  assert.match(page, /\{!offer\.on && \(\s*<div[^>]*data-once="soon"/);
  assert.deepEqual(PASS_LIST_PRICE, { month: 1200, year: 9900 });
  assert.match(page, /data-plans="gift-link"/);
  for (const locale of LOCALES) {
    const t = getDictionary(locale).plans;
    assert.match(t.passLine, /\{month\}/, locale);
    assert.match(t.passLine, /\{year\}/, locale);
  }
});

test("the copy no longer counts doors, and says what is true about the voice and the key", () => {
  const three = /\b(three|drei|drü|trois|tre|trais)\b|три/i;
  for (const locale of LOCALES) {
    const t = getDictionary(locale).plans;
    assert.doesNotMatch(t.otherLead, three, `${locale}: otherLead counts`);
    // The server voice is named as Standard German, in both places it is offered.
    for (const line of [t.freeVoice, t.paidVoice]) assert.match(line, /Standard German|Hochdeutsch|Hochdütsch|allemand standard|tedesco standard|tudestg da standard|литературном немецком/, `${locale}: ${line}`);
    // The key is sent to the server with each message; the page does not say it stays in the browser.
    assert.match(t.keyBrowser, /server|Server|serveur|сервер/, `${locale}: ${t.keyBrowser}`);
    for (const text of [t.keyBrowser, t.passLine, t.onceLead]) assert.doesNotMatch(text, /MwSt|VAT|TVA|IVA|НДС/, locale);
  }
  assert.doesNotMatch(getDictionary("en").plans.keyBrowser, /stays in your browser/);
  assert.doesNotMatch(getDictionary("de").plans.keyBrowser, /bleibt in deinem Browser/);
});

test("every checkout asks the billing country with the same control and the same helper", () => {
  for (const route of ["app/api/pay/subscribe/route.ts", "app/api/pay/checkout/route.ts", "app/api/pay/gift/route.ts"]) {
    assert.match(read(route), /if \(!billingCountryOf\(body\)\) return billingRefusal\(\);/, route);
  }
  for (const form of ["app/[locale]/pass/buy-pass.tsx", "app/[locale]/plans/plus-review.tsx", "app/[locale]/gift/gift-form.tsx"]) {
    const source = read(form);
    assert.match(source, /<BillingCountrySelect /, form);
    assert.match(source, /billingCountry: country/, form);
  }
  for (const locale of LOCALES) assert.ok(getDictionary(locale).plans.billing.otherLine.trim(), locale);
});

test("after a sitting the filled button is the learner's own next step, «Challenge a friend» a link, and a table has one invite control", () => {
  const summary = read("app/[locale]/_components/session/summary.tsx");
  // Owner, 2026-12-23: the flow from exercises to situations and chat must be smooth. One of the two shows, never both.
  assert.match(summary, /primary=\{\s*onward \? \(/);
  assert.equal([...summary.matchAll(/ENDING_PRIMARY\}/g)].length, 2, "the next situation, or another round");
  assert.match(summary, /<ChallengeLink locale=\{locale\} label=\{sessionT\.challenge\} \/>/);
  const table = read("app/[locale]/_components/stammtisch/table.tsx");
  assert.equal([...table.matchAll(/t\.invite\b/g)].length, 1);
});
