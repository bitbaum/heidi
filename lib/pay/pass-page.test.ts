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

/**
 * A code needs no price (`lib/pay/codes.ts`), so the field that takes one is
 * on the page in both states: an organisation's people must be able to redeem
 * on a deployment that sells nothing for Bitcoin.
 */
test("a code can be redeemed whether or not passes are sold, and only where a pass can be held", () => {
  assert.match(component, /const codes = passesEnabled\(\) && authEnabled;/);
  assert.match(component, /const redeem = codes && \(/);

  const off = component.indexOf('if (payments.state === "off")');
  const offBranch = component.slice(off, component.indexOf("\n  }\n", off));
  assert.ok(offBranch.includes("{redeem}"), "nothing takes a code while passes are not sold");
  assert.ok(component.slice(off + offBranch.length).includes("{redeem"), "nothing takes a code while passes are sold");
  // The sentence under the field says which of the two "off"s this is.
  assert.match(offBranch, /codes \? a\.notSold : a\.off/);
});

test("the stronger model is promised only where one is configured", () => {
  assert.match(component, /const lead = passModelConfigured\(\) \? a\.leadModel : a\.lead;/);
  assert.ok(!component.includes("lead={a.leadModel}"), "the pass page promises the model unconditionally");
});

test("the code field is a plain input: a code is not words to dictate", () => {
  const field = readFileSync(new URL("../../app/[locale]/pass/redeem-code.tsx", import.meta.url), "utf8");
  assert.match(field, /<input\b/);
  assert.match(field, /fetch\("\/api\/pay\/redeem"/);
  assert.ok(!field.includes("<textarea"));
});
