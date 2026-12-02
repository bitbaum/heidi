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
  // `dict.pass.lead` says "you pay Heidi in Bitcoin": only while the Bitcoin rail is on.
  assert.match(page, /payments\.state === "on" && payments\.config \? dict\.pass\.lead : passLead\(dict\.pass\.auto, /);
});

/**
 * Two rails, each on or off by itself (`lib/pay/service.ts`). The page may
 * say about a rail only what is true while that rail is on.
 */
test("each rail's price, button and sentence appear only for a rail that is switched on", () => {
  const on = component.slice(component.indexOf("const planIds"));
  // Prices and buttons are drawn from the rails the server reports, never from a list in the page.
  assert.match(on, /payments\.rails\.flatMap/);
  assert.match(on, /rail=\{rail\}/);
  assert.match(on, /\{payments\.card && <p>\{a\.cardHow\}<\/p>\}/);
  assert.match(on, /\{payments\.config && <p>\{a\.how\}<\/p>\}/);
  // The link to OrangeCat, and everything said about Bitcoin beside it, only with the Bitcoin rail.
  const support = on.slice(on.indexOf("{payments.config && (\n        <Section"));
  assert.ok(support.includes('data-pay="orangecat"'));
  assert.equal(on.split('data-pay="orangecat"').length, 2, "the OrangeCat link is drawn more than once");
  assert.ok(on.indexOf('data-pay="orangecat"') > on.indexOf("{payments.config && (\n        <Section"), "the OrangeCat link is shown without the Bitcoin rail");
});

test("buying a pass is the one filled action; the code and the OrangeCat link are outlined", () => {
  const on = component.slice(component.indexOf("const planIds"));
  const link = on.slice(on.indexOf('data-pay="orangecat"'), on.indexOf("{t.button}"));
  assert.ok(!link.includes("bg-action"), "the OrangeCat link is a filled button again");
  const field = readFileSync(new URL("../../app/[locale]/pass/redeem-code.tsx", import.meta.url), "utf8");
  assert.ok(!field.includes("bg-action"), "the redeem button is a filled button again");
  const buy = readFileSync(new URL("../../app/[locale]/pass/buy-pass.tsx", import.meta.url), "utf8");
  assert.ok(buy.includes("bg-action"));
});

test("the pay button goes where the server says: Stripe's page for francs, the invoice page for Bitcoin", () => {
  const buy = readFileSync(new URL("../../app/[locale]/pass/buy-pass.tsx", import.meta.url), "utf8");
  assert.match(buy, /JSON\.stringify\(\{ plan, rail, locale \}\)/);
  assert.match(buy, /window\.location\.assign\(body\.redirect\)/);
  assert.ok(buy.indexOf("body?.redirect") < buy.indexOf("router.push"), "a hosted page is not preferred over the invoice page");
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
  assert.match(component, /const lead = passLead\(a, \{ voice: serverVoiceConfigured\(\), model: passModelConfigured\(\) \}\);/);
  assert.ok(!component.includes("lead={a.leadModel}"), "the pass page promises the model unconditionally");
});

test("the code field is a plain input: a code is not words to dictate", () => {
  const field = readFileSync(new URL("../../app/[locale]/pass/redeem-code.tsx", import.meta.url), "utf8");
  assert.match(field, /<input\b/);
  assert.match(field, /fetch\("\/api\/pay\/redeem"/);
  assert.ok(!field.includes("<textarea"));
});
