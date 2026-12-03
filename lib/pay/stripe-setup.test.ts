import { test } from "node:test";
import assert from "node:assert/strict";
import { STRIPE_SUBSCRIPTION_EVENTS } from "@bitbaum/paykit/stripe";
import { lookupKey, planOfPrice, readPriceSetting, setUpStripe, webhookUrl, WEBHOOK_EVENTS, type SetupNames, type SetupStore } from "./stripe-setup.ts";

/**
 * «Stripe einrichten» against a fake Stripe (a mocked `fetch` that keeps
 * what it is sent): what it makes, that a second run makes nothing twice,
 * that a changed price gets a new Price, and that Stripe's own message is
 * what the owner reads when a step fails.
 *
 * Every price and key below is a TEST value.
 */

const SITE = "https://heidi.test";
const PRICES = {
  HEIDI_PLUS_MONTH_CHF: "10",
  HEIDI_PLUS_YEAR_CHF: "90",
  HEIDI_MAX_MONTH_CHF: "20",
  HEIDI_MAX_YEAR_CHF: "180",
};
const NAMES: SetupNames = {
  price: (plan) => `STRIPE_PRICE_${plan.toUpperCase().replace("-", "_")}`,
  portal: "STRIPE_PORTAL_CONFIGURATION",
  endpoint: "STRIPE_WEBHOOK_ENDPOINT",
  webhookSecret: "STRIPE_WEBHOOK_SECRET",
};

type Obj = Record<string, unknown> & { id: string };

/** A small Stripe: products, prices, portal configurations and webhook endpoints, in memory. */
function fakeStripe() {
  const products = new Map<string, Obj>();
  const prices = new Map<string, Obj>();
  const portals = new Map<string, Obj>();
  const endpoints = new Map<string, Obj>();
  const calls: string[] = [];
  const forms: Record<string, URLSearchParams> = {};
  let n = 0;
  const id = (prefix: string) => `${prefix}_${++n}`;
  const fail: { path?: RegExp; message?: string; status?: number } = {};
  const missing = (what: string) => Response.json({ error: { type: "invalid_request_error", code: "resource_missing", message: `No such ${what}` } }, { status: 404 });
  const list = (items: Obj[]) => Response.json({ object: "list", data: items, has_more: false });

  const fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const method = init?.method ?? "GET";
    const form = new URLSearchParams(typeof init?.body === "string" ? init.body : "");
    const path = url.pathname;
    calls.push(`${method} ${path}`);
    forms[`${method} ${path}`] = form;
    assert.equal(new Headers(init?.headers).get("authorization"), "Bearer sk_test_setup");
    if (fail.path?.test(`${method} ${path}`)) {
      return Response.json({ error: { type: "invalid_request_error", message: fail.message } }, { status: fail.status ?? 400 });
    }

    let m: RegExpMatchArray | null;
    if ((m = path.match(/^\/v1\/products\/([\w-]+)$/))) {
      const found = products.get(m[1]!);
      if (!found) return missing("product");
      if (method === "POST") Object.assign(found, Object.fromEntries(form));
      return Response.json(found);
    }
    if (path === "/v1/products" && method === "POST") {
      const p = { id: form.get("id")!, name: form.get("name"), active: true };
      products.set(p.id, p);
      return Response.json(p);
    }
    if (path === "/v1/prices" && method === "GET") {
      const key = url.searchParams.get("lookup_keys[]");
      return list([...prices.values()].filter((p) => p.active && p.lookup_key === key));
    }
    if (path === "/v1/prices" && method === "POST") {
      const key = form.get("lookup_key");
      if (form.get("transfer_lookup_key") === "true") for (const p of prices.values()) if (p.lookup_key === key) p.lookup_key = null;
      const p: Obj = {
        id: id("price"),
        product: form.get("product"),
        unit_amount: Number(form.get("unit_amount")),
        currency: form.get("currency"),
        recurring: { interval: form.get("recurring[interval]") },
        lookup_key: key,
        metadata: { plan_id: form.get("metadata[plan_id]") },
        active: true,
      };
      prices.set(p.id, p);
      return Response.json(p);
    }
    if ((m = path.match(/^\/v1\/prices\/(\w+)$/)) && method === "POST") {
      const p = prices.get(m[1]!);
      if (!p) return missing("price");
      if (form.get("active") === "false") p.active = false;
      return Response.json(p);
    }
    if (path === "/v1/billing_portal/configurations" && method === "GET") return list([...portals.values()]);
    if (path === "/v1/billing_portal/configurations" && method === "POST") {
      const c = { id: id("bpc"), metadata: { heidi: form.get("metadata[heidi]") } };
      portals.set(c.id, c);
      return Response.json(c);
    }
    if ((m = path.match(/^\/v1\/billing_portal\/configurations\/(\w+)$/))) {
      const c = portals.get(m[1]!);
      return c ? Response.json(c) : missing("configuration");
    }
    if (path === "/v1/webhook_endpoints" && method === "GET") return list([...endpoints.values()].map(({ secret: _secret, ...e }) => e as Obj));
    if (path === "/v1/webhook_endpoints" && method === "POST") {
      const e = { id: id("we"), url: form.get("url"), secret: `whsec_fake${n}secret`, enabled_events: [...form.entries()].filter(([k]) => k.startsWith("enabled_events")).map(([, v]) => v) };
      endpoints.set(e.id, e);
      return Response.json(e);
    }
    if ((m = path.match(/^\/v1\/webhook_endpoints\/(\w+)$/))) {
      const e = endpoints.get(m[1]!);
      if (!e) return missing("webhook endpoint");
      if (method === "DELETE") {
        endpoints.delete(e.id);
        return Response.json({ id: e.id, deleted: true });
      }
      const { secret: _secret, ...rest } = e;
      return Response.json(rest);
    }
    return Response.json({ error: { message: `not in this fake: ${method} ${path}` } }, { status: 404 });
  }) as typeof globalThis.fetch;

  return { fetch, products, prices, portals, endpoints, calls, forms, fail };
}

/** What the page stores: a plain map standing in for `pay_settings`. */
function memoryStore(env: Record<string, string>): SetupStore & { values: Record<string, string> } {
  const values: Record<string, string> = { ...env };
  return {
    values,
    get env() {
      return values;
    },
    save: async (name, value) => {
      values[name] = value;
    },
    clear: async (name) => {
      delete values[name];
    },
  };
}

const run = (stripe: ReturnType<typeof fakeStripe>, store: SetupStore) =>
  setUpStripe({ secretKey: "sk_test_setup", store, names: NAMES, site: SITE, fetch: stripe.fetch });

test("a first run makes the products, the four prices, the portal and the webhook, and stores what it made", async () => {
  const stripe = fakeStripe();
  const store = memoryStore(PRICES);
  const steps = await run(stripe, store);
  assert.deepEqual(
    steps.map((s) => [s.id, s.state]),
    [
      ["prices", "done"],
      ["portal", "done"],
      ["webhook", "done"],
    ],
  );
  assert.deepEqual([...stripe.products.keys()].sort(), ["heidi-max", "heidi-plus"]);
  assert.equal(stripe.prices.size, 4);
  const yearMax = [...stripe.prices.values()].find((p) => p.lookup_key === lookupKey("max-year"));
  assert.equal(yearMax?.unit_amount, 18000);
  assert.deepEqual(yearMax?.recurring, { interval: "year" });
  assert.equal(readPriceSetting(store.values.STRIPE_PRICE_MAX_YEAR, 18000), yearMax?.id);

  // The portal switches between all four prices of the two products, and cancels at the period's end.
  const portal = stripe.forms["POST /v1/billing_portal/configurations"]!;
  assert.equal(portal.get("features[subscription_cancel][mode]"), "at_period_end");
  assert.equal(portal.get("features[payment_method_update][enabled]"), "true");
  assert.equal(portal.get("features[subscription_update][enabled]"), "true");
  assert.deepEqual(
    [portal.get("features[subscription_update][products][0][product]"), portal.get("features[subscription_update][products][1][product]")],
    ["heidi-plus", "heidi-max"],
  );
  assert.ok(portal.get("features[subscription_update][products][1][prices][1]")?.startsWith("price_"));
  assert.equal(store.values.STRIPE_PORTAL_CONFIGURATION, [...stripe.portals.keys()][0]);

  // The webhook is at the site's address, for every subscription event and the pass's checkout events; its secret is stored.
  const [endpoint] = [...stripe.endpoints.values()];
  assert.equal(endpoint?.url, `${SITE}/api/pay/webhook/stripe`);
  assert.equal(webhookUrl(`${SITE}/`), endpoint?.url);
  for (const event of [...STRIPE_SUBSCRIPTION_EVENTS, "checkout.session.completed"]) assert.ok((endpoint?.enabled_events as string[]).includes(event), event);
  assert.deepEqual([...(endpoint?.enabled_events as string[])].sort(), [...WEBHOOK_EVENTS].sort());
  assert.equal(store.values.STRIPE_WEBHOOK_SECRET, endpoint?.secret);
  assert.equal(store.values.STRIPE_WEBHOOK_ENDPOINT, endpoint?.id);
  // The secret is never in what the page is told.
  assert.equal(JSON.stringify(steps).includes(String(endpoint?.secret)), false);
});

test("a second run makes nothing twice: everything is found again", async () => {
  const stripe = fakeStripe();
  const store = memoryStore(PRICES);
  await run(stripe, store);
  const secret = store.values.STRIPE_WEBHOOK_SECRET;
  const again = await run(stripe, store);
  assert.deepEqual(
    again.map((s) => [s.id, s.state]),
    [
      ["prices", "exists"],
      ["portal", "exists"],
      ["webhook", "exists"],
    ],
  );
  assert.equal(stripe.products.size, 2);
  assert.equal(stripe.prices.size, 4);
  assert.equal(stripe.portals.size, 1);
  assert.equal(stripe.endpoints.size, 1);
  assert.equal(store.values.STRIPE_WEBHOOK_SECRET, secret, "the stored secret was replaced");
  assert.ok(!stripe.calls.some((c) => c.startsWith("DELETE")), "an endpoint was deleted on a re-run");
  assert.equal(stripe.calls.filter((c) => c === "POST /v1/prices").length, 4, "a Price was made twice");
});

test("a price the owner changed gets a new Price; the old one is archived and the key moves", async () => {
  const stripe = fakeStripe();
  const store = memoryStore(PRICES);
  await run(stripe, store);
  const old = readPriceSetting(store.values.STRIPE_PRICE_PLUS_MONTH, 1000);
  assert.ok(old);
  store.values.HEIDI_PLUS_MONTH_CHF = "12";
  const steps = await run(stripe, store);
  assert.equal(steps[0]?.state, "done");
  assert.equal(stripe.prices.get(old)?.active, false);
  const now = readPriceSetting(store.values.STRIPE_PRICE_PLUS_MONTH, 1200);
  assert.ok(now && now !== old);
  assert.equal(stripe.prices.get(now)?.lookup_key, "heidi-plus-month");
  // The stored id for the old amount is no longer used for the new one.
  assert.equal(readPriceSetting(store.values.STRIPE_PRICE_PLUS_MONTH, 1000), null);
});

test("an endpoint at the address whose secret is not known here is made again, so the webhook can be verified", async () => {
  const stripe = fakeStripe();
  const store = memoryStore(PRICES);
  await run(stripe, store);
  const first = store.values.STRIPE_WEBHOOK_ENDPOINT;
  delete store.values.STRIPE_WEBHOOK_SECRET;
  const [, , webhook] = await run(stripe, store);
  assert.equal(webhook?.state, "done");
  assert.equal(stripe.endpoints.size, 1);
  assert.ok(!stripe.endpoints.has(first!), "the endpoint without a known secret is still there");
  assert.ok(store.values.STRIPE_WEBHOOK_SECRET?.startsWith("whsec_"));
});

test("without a price, the prices are skipped and the portal offers no switching; the webhook is still made", async () => {
  const stripe = fakeStripe();
  const store = memoryStore({});
  const steps = await run(stripe, store);
  assert.deepEqual(
    steps.map((s) => s.state),
    ["skipped", "done", "done"],
  );
  assert.equal(stripe.forms["POST /v1/billing_portal/configurations"]?.get("features[subscription_update][enabled]"), "false");
});

test("a failed step says Stripe's own message, and the others still run", async () => {
  const stripe = fakeStripe();
  stripe.fail.path = /^POST \/v1\/billing_portal\/configurations$/;
  stripe.fail.message = "You must provide a privacy policy URL in your Dashboard's public details first.";
  const store = memoryStore(PRICES);
  const steps = await run(stripe, store);
  assert.deepEqual(
    steps.map((s) => s.state),
    ["done", "failed", "done"],
  );
  assert.equal(steps[1]?.detail, "You must provide a privacy policy URL in your Dashboard's public details first.");

  // A key without the rights: every step fails, each with what Stripe said.
  const denied = fakeStripe();
  denied.fail.path = /./;
  denied.fail.status = 403;
  denied.fail.message = "The provided key does not have the required permissions.";
  const all = await run(denied, memoryStore(PRICES));
  assert.deepEqual(
    all.map((s) => [s.state, s.detail]),
    [
      ["failed", "The provided key does not have the required permissions."],
      ["failed", "The provided key does not have the required permissions."],
      ["failed", "The provided key does not have the required permissions."],
    ],
  );
});

test("a Price says its plan: by metadata, or by Heidi's lookup key; anything else is no plan", () => {
  assert.equal(planOfPrice({ metadata: { plan_id: "max-year" } }), "max-year");
  assert.equal(planOfPrice({ lookup_key: "heidi-plus-month", metadata: {} }), "plus-month");
  assert.equal(planOfPrice({ lookup_key: "other-shop-month" }), null);
  assert.equal(planOfPrice(null), null);
  assert.equal(readPriceSetting("price_1:1500", 1500), "price_1");
  assert.equal(readPriceSetting("price_1:1500", 1600), null);
  assert.equal(readPriceSetting(undefined, 1500), null);
});
