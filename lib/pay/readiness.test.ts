import { test } from "node:test";
import assert from "node:assert/strict";
import { readiness } from "./readiness.ts";

/**
 * The owner's checklist names variables and never their values: it is a
 * page, and it would be one screenshot away from a leaked key.
 */
const ENV = {
  STRIPE_SECRET_KEY: "sk_live_secret_value_that_must_not_show",
  STRIPE_WEBHOOK_SECRET: "whsec_secret_value_that_must_not_show",
  HEIDI_PASS_30_CHF: "12",
  ORANGECAT_API_KEY: "ock_secret_value_that_must_not_show",
};

test("no value of any variable is in what the page is given", () => {
  const dump = JSON.stringify(readiness(ENV));
  for (const value of Object.values(ENV)) {
    if (value.length > 4) assert.equal(dump.includes(value), false, `${value} reached the page`);
  }
});

test("a rail is on exactly when what it needs is set, and says what is missing otherwise", () => {
  const card = (env: Record<string, string>) => readiness(env).rails.find((r) => r.id === "card");
  const off = card({});
  assert.equal(off?.on, false);
  assert.deepEqual(
    off?.checks.filter((c) => !c.set && !c.optional).map((c) => c.name),
    ["HEIDI_SALES_ENABLED=1", "STRIPE_SECRET_KEY", "HEIDI_PASS_30_CHF"],
  );
  // The provider's own steps are always written out, with the address to paste.
  assert.ok(off?.steps.some((s) => s.includes("/api/pay/webhook/stripe") && s.includes("checkout.session.completed")));
  assert.ok(off?.steps.some((s) => s.includes("TWINT")));

  // Key and price without the master switch sell nothing (`paymentsState`), and the checklist says so.
  const unsold = card(ENV);
  assert.equal(unsold?.on, false);
  assert.match(unsold?.summary ?? "", /HEIDI_SALES_ENABLED/);

  const on = card({ ...ENV, HEIDI_SALES_ENABLED: "1" });
  assert.equal(on?.summary, "On. 30 days for CHF 12.00.");
  assert.equal(on?.checks.find((c) => c.name === "STRIPE_SECRET_KEY")?.set, true);
});
