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
  assert.match(buy, /JSON\.stringify\(\{ plan, rail, locale \}\)/);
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

test("the plan screens are paykit's: Heidi draws no cards of its own and sets no fixed width", () => {
  const view = read("../../app/[locale]/plans/plans-view.tsx");
  const review = read("../../app/[locale]/plans/plus-review.tsx");
  assert.match(view, /from "@bitbaum\/paykit\/react"/);
  assert.match(view, /<PlanPicker\b/);
  assert.match(review, /<PlanReview\b/);
  // Free | Plus | Max | Own key | Organisations, Plus chosen first.
  assert.match(view, /defaultTier="plus"/);
  assert.match(
    view,
    /simple\("free", free\),\s*subscription\("plus", plus, plusWords, paths\.plus\),\s*subscription\("max", max, maxWords, paths\.max\),\s*simple\("key", ownKey\),\s*simple\("organisations", organisations\)/,
  );
  for (const file of [view, review]) assert.ok(!/\bw-\[\d+px\]|min-w-\[\d+px\]/.test(file), "a fixed pixel width");
  const css = read("../../app/globals.css");
  assert.match(css, /@import "@bitbaum\/paykit\/styles\.css";/);
  // Five tabs on a phone: one row that scrolls, never a wrapped box.
  assert.match(css, /\.pk-switch\[data-count="5"\]/);
});

test("Plus and Max show periods and a button only while they are on sale; otherwise «coming soon» and the notify form", () => {
  const view = read("../../app/[locale]/plans/plans-view.tsx");
  const on = view.indexOf("...(view.on");
  assert.ok(on > 0);
  const [onBranch, offBranch] = view.slice(on).split(/\n\s*: \{ price: view\.soonPrice/);
  assert.match(onBranch, /periods: view\.periods/);
  assert.ok(offBranch !== undefined && offBranch.includes("<Notify"), "no «coming soon» while a tier is off");
  assert.ok(!offBranch.split("\n")[0]!.includes("periods"), "periods drawn while nothing is on sale");
});
