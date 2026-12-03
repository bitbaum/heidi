import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { subscriptionConfig, tierPlans } from "../config/payments.ts";

/**
 * «Zahlungen»: the owner's prices and keys in Postgres, laid over the
 * environment. Against Heidi's own migrations on a real Postgres (PGlite).
 *
 * Every price and key below is a TEST value.
 */

const SECRET = "test-session-secret-0123456789abcdef0123456789";
const ENV = { AUTH_SECRET: SECRET };
const KEY = "sk_test_51settingsTESTkeyABCDwxyz";
const HOOK = "whsec_settingsTESTsecret9876";

let pg: PGlite;
let settings: typeof import("./settings.ts");
let db: ReturnType<typeof drizzle<typeof schema>>;

before(async () => {
  pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  db = drizzle(pg, { schema });
  mock.module(new URL("../db/index.ts", import.meta.url).href, {
    namedExports: { db, getDb: () => db, dbConfigured: () => true, schema },
  });
  settings = await import("./settings.ts");
});

after(async () => {
  await pg.close();
});

const opts = () => ({ database: db as never, env: ENV });
const raw = async (name: string) => (await pg.query<{ value: string; sealed: boolean }>("select value, sealed from pay_settings where name = $1", [name])).rows[0];

test("the stored value comes first, then the environment, then nothing", async () => {
  const env = { ...ENV, HEIDI_PLUS_MONTH_CHF: "10", HEIDI_MAX_MONTH_CHF: "20" };
  // Nothing stored: the environment.
  assert.equal((await settings.payEnv(env, 0)).HEIDI_PLUS_MONTH_CHF, "10");

  const saved = await settings.saveSettings({ HEIDI_PLUS_MONTH_CHF: "12.50" }, opts());
  assert.deepEqual(saved, { ok: true, saved: ["HEIDI_PLUS_MONTH_CHF"], cleared: [] });
  const merged = await settings.payEnv(env, 1);
  assert.equal(merged.HEIDI_PLUS_MONTH_CHF, "12.50", "the stored price did not win");
  assert.equal(merged.HEIDI_MAX_MONTH_CHF, "20", "an unset price lost its environment value");
  assert.equal(tierPlans("plus", merged)[0]?.price.amount, 1250);

  // An empty field hands the price back to the environment.
  await settings.saveSettings({ HEIDI_PLUS_MONTH_CHF: "" }, opts());
  assert.equal((await settings.payEnv(env, 2)).HEIDI_PLUS_MONTH_CHF, "10");
  // Neither: off.
  assert.equal((await settings.payEnv(ENV, 3)).HEIDI_PLUS_MONTH_CHF, undefined);
});

test("a secret is sealed at rest, opened on the server, and never shown: set, last four, test or live", async () => {
  const saved = await settings.saveSettings({ STRIPE_SECRET_KEY: KEY, STRIPE_WEBHOOK_SECRET: HOOK }, opts());
  assert.equal(saved.ok, true);

  const row = await raw("STRIPE_SECRET_KEY");
  assert.equal(row?.sealed, true);
  assert.ok(row && !row.value.includes(KEY) && !row.value.includes("wxyz"), "the key is stored readable");
  assert.equal(settings.unseal("STRIPE_SECRET_KEY", row!.value, ENV), KEY);
  // Sealed for its own name: the same text does not open as another setting.
  assert.throws(() => settings.unseal("STRIPE_WEBHOOK_SECRET", row!.value, ENV));

  const stored = await settings.storedSettings(db as never, ENV);
  assert.equal(stored.STRIPE_SECRET_KEY, KEY);
  assert.equal(stored.STRIPE_WEBHOOK_SECRET, HOOK);
  assert.ok(subscriptionConfig({ ...stored, HEIDI_PLUS_MONTH_CHF: "10" }));

  const view = settings.settingsView(stored, ENV);
  const dump = JSON.stringify(view);
  assert.equal(dump.includes(KEY), false, "the key reached the page");
  assert.equal(dump.includes(HOOK), false, "the webhook secret reached the page");
  assert.deepEqual(view.secrets.find((s) => s.name === "STRIPE_SECRET_KEY"), {
    name: "STRIPE_SECRET_KEY",
    set: true,
    source: "saved",
    last4: "wxyz",
    mode: "test",
  });

  // Under another session secret it cannot be opened, and reads as not set rather than as garbage.
  const quiet = mock.method(console, "error", () => undefined);
  try {
    const other = await settings.storedSettings(db as never, { AUTH_SECRET: "another-secret-0123456789abcdef0123456789ab" });
    assert.equal(other.STRIPE_SECRET_KEY, undefined);
  } finally {
    quiet.mock.restore();
  }
});

test("an empty secret field keeps the one set; only «remove» clears it", async () => {
  await settings.saveSettings({ STRIPE_SECRET_KEY: "" }, opts());
  assert.equal((await settings.storedSettings(db as never, ENV)).STRIPE_SECRET_KEY, KEY);
  const cleared = await settings.saveSettings({}, { ...opts(), clear: ["STRIPE_WEBHOOK_SECRET"] });
  assert.deepEqual(cleared, { ok: true, saved: [], cleared: ["STRIPE_WEBHOOK_SECRET"] });
  assert.equal(await raw("STRIPE_WEBHOOK_SECRET"), undefined);
  // A key from the environment shows as from there, a live one as live.
  const view = settings.settingsView({}, { STRIPE_SECRET_KEY: "sk_live_0123456789abcd" });
  assert.deepEqual(view.secrets[0], { name: "STRIPE_SECRET_KEY", set: true, source: "env", last4: "abcd", mode: "live" });
});

test("nothing is stored unless everything sent is valid", async () => {
  const bad = await settings.saveSettings(
    {
      HEIDI_MAX_MONTH_CHF: "29",
      HEIDI_MAX_YEAR_CHF: "lots",
      HEIDI_MAX_INTRO_MONTHS: "13",
      HEIDI_SALES_ENABLED: "yes",
      STRIPE_SECRET_KEY: "pk_test_publishable",
      STRIPE_WEBHOOK_SECRET: "nope",
      DATABASE_URL: "postgres://elsewhere",
    },
    opts(),
  );
  assert.deepEqual(bad, {
    ok: false,
    errors: {
      HEIDI_MAX_YEAR_CHF: "price",
      HEIDI_MAX_INTRO_MONTHS: "months",
      HEIDI_SALES_ENABLED: "switch",
      STRIPE_SECRET_KEY: "stripe-key",
      STRIPE_WEBHOOK_SECRET: "webhook-secret",
      DATABASE_URL: "unknown",
    },
  });
  assert.equal(await raw("HEIDI_MAX_MONTH_CHF"), undefined, "a valid field was stored next to invalid ones");
  // A price of nothing is not a price.
  assert.equal(settings.problemWith("HEIDI_PLUS_MONTH_CHF", "0"), "price");
});

test("the eight prices, sales and the two keys are what the form edits", () => {
  assert.equal(settings.PRICE_SETTINGS.length, 8);
  assert.deepEqual(
    [...settings.EDITABLE_SETTINGS].sort(),
    [
      "HEIDI_MAX_INTRO_CHF",
      "HEIDI_MAX_INTRO_MONTHS",
      "HEIDI_MAX_MONTH_CHF",
      "HEIDI_MAX_YEAR_CHF",
      "HEIDI_PLUS_INTRO_CHF",
      "HEIDI_PLUS_INTRO_MONTHS",
      "HEIDI_PLUS_MONTH_CHF",
      "HEIDI_PLUS_YEAR_CHF",
      "HEIDI_SALES_ENABLED",
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
    ],
  );
});

test("what «Stripe einrichten» makes is stored, a webhook secret sealed; nothing else can be written that way", async () => {
  await settings.saveSetupValue(settings.STRIPE_PRICE_SETTING("max-year"), "price_123:24000", opts());
  assert.equal((await raw("STRIPE_PRICE_MAX_YEAR"))?.value, "price_123:24000");
  await settings.saveSetupValue("STRIPE_WEBHOOK_SECRET", HOOK, opts());
  assert.equal((await raw("STRIPE_WEBHOOK_SECRET"))?.sealed, true);
  await assert.rejects(() => settings.saveSetupValue("DATABASE_URL", "x", opts()));
  await settings.clearSetupValue("STRIPE_PRICE_MAX_YEAR", db as never);
  assert.equal(await raw("STRIPE_PRICE_MAX_YEAR"), undefined);
});
