import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { INDEXED_ROUTES, ROUTES, href } from "../i18n/routes.ts";

/**
 * /pass became /plans. What these keep: the old address still lands on the
 * new one, the pieces that take money are the ones that were checked before,
 * and the code field is still reachable.
 */
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("/pass redirects to /plans and is out of the sitemap", () => {
  const page = read("../../app/[locale]/pass/page.tsx");
  assert.match(page, /redirect\(href\(locale, "plans"\)\)/);
  assert.ok(!page.includes("BuyPass"), "the old page still sells");
  assert.ok(ROUTES.some((r) => r.key === "plans" && r.segment === "plans"));
  assert.ok(INDEXED_ROUTES.some((r) => r.key === "plans"));
  assert.ok(!INDEXED_ROUTES.some((r) => r.key === "pass"), "a redirect is advertised in the sitemap");
  assert.equal(href("de", "plans"), "/de/plans");
});

test("the plans page is on the bar, the phone menu and the footer", () => {
  assert.match(read("../../app/[locale]/_components/shell/header-nav.tsx"), /dict\.nav\.plans/);
  assert.match(read("../../app/[locale]/_components/shell/menu-sheet.tsx"), /dict\.nav\.plans/);
  assert.match(read("../../app/[locale]/_components/shell/site-footer.tsx"), /"plans"/);
});

test("nothing links through /pass any more", () => {
  for (const file of [
    "../../app/[locale]/settings/page.tsx",
    "../../app/[locale]/_components/chat/workspace.tsx",
    "../../app/[locale]/_components/chat/dock-panel.tsx",
    "../../app/[locale]/_components/chat/use-workspace-transport.ts",
    "../../app/[locale]/_components/home/chat.tsx",
    "../../app/[locale]/pass/checkout/[id]/page.tsx",
  ]) {
    assert.ok(!/href\(locale, "pass"\)/.test(read(file)), `${file} still links to /pass`);
  }
});

test("buying a pass is the one filled action on the card; the code field is outlined and plain", () => {
  const buy = read("../../app/[locale]/pass/buy-pass.tsx");
  assert.ok(buy.includes("bg-action"));
  const field = read("../../app/[locale]/pass/redeem-code.tsx");
  assert.ok(!field.includes("bg-action"), "the redeem button is a filled button again");
  assert.match(field, /<input\b/);
  assert.match(field, /fetch\("\/api\/pay\/redeem"/);
  assert.ok(!field.includes("<textarea"));
});

test("the pay button goes where the server says: Stripe's page for francs, the invoice page for Bitcoin", () => {
  const buy = read("../../app/[locale]/pass/buy-pass.tsx");
  assert.match(buy, /JSON\.stringify\(\{ plan, rail, locale, billingCountry: country \}\)/);
  assert.match(buy, /window\.location\.assign\(body\.redirect\)/);
  assert.ok(buy.indexOf("body?.redirect") < buy.indexOf("router.push"), "a hosted page is not preferred over the invoice page");
});

test("a code is redeemed under the cards, whether or not passes are sold", () => {
  const page = read("../../app/[locale]/plans/page.tsx");
  assert.match(page, /const codes = passesEnabled\(\) && authEnabled;/);
  assert.match(page, /\{codes && \(\s*<details id="code"/);
  // Not inside the on-sale branch: the page has no such branch around it.
  assert.ok(page.indexOf("{codes && (") > page.indexOf("<PlansView"));
});

test("three plans side by side, the other ways under them; the review step stays paykit's; no fixed width", () => {
  const view = read("../../app/[locale]/plans/plans-view.tsx");
  const review = read("../../app/[locale]/plans/plus-review.tsx");
  assert.match(review, /<PlanReview\b/);
  // Free | Plus | Max as columns, in that order, on a grid that is one column on a phone.
  assert.match(view, /const COLUMNS = "grid grid-cols-safe[^"]*lg:grid-cols-3[^"]*";/);
  assert.match(view, /<Column\s+id="free"[\s\S]*\{paid\("plus", plus, plusWords, paths\.plus\)\}\s*\{paid\("max", max, maxWords, paths\.max\)\}/);
  // Own key, organisations and the pass are NOT plans: they come after the comparison.
  const order = ['data-plans="columns"', 'data-plans="every"', 'data-plans="compare"', 'data-plans="other"'].map((mark) => view.indexOf(mark));
  assert.ok(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1]!)), "columns, what every plan has, the table, the other ways");
  for (const file of [view, review]) assert.ok(!/\bw-\[\d+px\]|min-w-\[\d+px\]/.test(file), "a fixed pixel width");
  const css = read("../../app/globals.css");
  assert.match(css, /@import "@bitbaum\/paykit\/styles\.css";/);
});

test("a paid column shows its price whenever it has one, and a buy button only while a checkout can open; otherwise «coming soon»", () => {
  const view = read("../../app/[locale]/plans/plans-view.tsx");
  assert.match(view, /view\.on && view\.buyable && shown \? \(\s*<button type="button" data-plan-action=\{tier\}/);
  assert.match(view, /\) : \(\s*<Notify locale=\{locale\} words=\{notifyWords\} \/>/);
  const page = read("../../app/[locale]/plans/page.tsx");
  // Buyable is the sales switch's answer, never the price's.
  assert.match(page, /const buyable = subs\.payable \|\| \(onOrangeCat && orangeCatOpen\(env, actorId \? await callerIsOwner\(\) : false\)\);/);
  // What is sold is worded the same for everybody, whoever can buy it: a visitor read of a renewal nobody sold (2026-12-26).
  assert.match(page, /const onOrangeCat = !subs\.payable && orangeCatOpen\(env, true\);/);
  // The review step on OrangeCat has no pay button for somebody who cannot buy yet.
  assert.match(page, /overlap: payOff \? \{ \.\.\.payOff, manageable: false \} : null,/);
  // Yearly first: the page opens on it.
  assert.ok(page.indexOf('id: "year"') < page.indexOf('id: "month"'));
});
