import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * The defect this file exists for: /pass showed «Pay in Bitcoin on OrangeCat»
 * while passes were not configured, above its own sentence that a payment
 * cannot be matched to an account. A pay button that grants nothing.
 *
 * A source check, in the shape `voice/wired.test.ts` uses: the page is a
 * server component reading the environment and the database, and what failed
 * was an order of two things in one file, which a source check can see.
 */
const page = readFileSync(new URL("../../app/[locale]/pass/page.tsx", import.meta.url), "utf8");
const component = page.slice(page.indexOf("export default async function PassPage"));

test("while passes are off, the page returns before anything that takes money", () => {
  const off = component.indexOf('if (payments.state === "off")');
  assert.ok(off > 0, "the page has no off state of its own");

  const offBranch = component.slice(off, component.indexOf("\n  }\n", off));
  assert.match(offBranch, /data-pass="off"/, "the off state does not say that passes are off");
  assert.match(offBranch, /href=\{href\(locale, "chat"\)\}/, "the off state leads nowhere");
  for (const paying of ['data-pay="orangecat"', "t.button", "BuyPass", "href={url}"]) {
    assert.ok(!offBranch.includes(paying), `the off state still offers ${paying}`);
    assert.ok(component.indexOf(paying) > off, `${paying} is rendered before the off state is decided`);
  }
});

test("the search-result description does not promise a payment that is not offered", () => {
  assert.match(page, /paymentsState\(\)\.state === "on" \? dict\.pass\.lead : dict\.pass\.auto\.lead/);
});
