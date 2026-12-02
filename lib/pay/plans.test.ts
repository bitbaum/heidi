import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { CAP_DEFAULTS, caps } from "../config/caps.ts";
import { plansOffer, savingsPercent } from "./plans.ts";
import { freeBenefits, passBenefits } from "./plan-cards.ts";
import { keepNotify, readNotify } from "./pass-notify.ts";
import { countPlans } from "./plans-count.ts";
import { GO, usageKey, type Known } from "../domain/usage/keys.ts";
import { syncStance, decodeSyncSetting } from "../domain/progress/sync.ts";

const SATS = { HEIDI_SALES_ENABLED: "on", HEIDI_PASS_30_SATS: "1000", HEIDI_PASS_365_SATS: "9000" };

test("the saving is the year against twelve 30-day passes, in whole percent", () => {
  assert.equal(savingsPercent({ currency: "CHF", amount: 1000 }, { currency: "CHF", amount: 9000 }), 25);
  assert.equal(savingsPercent({ currency: "CHF", amount: 1200 }, { currency: "CHF", amount: 10000 }), 31);
  // Only when both are set, in the same currency, and the year is really cheaper.
  assert.equal(savingsPercent(undefined, { currency: "CHF", amount: 9000 }), null);
  assert.equal(savingsPercent({ currency: "CHF", amount: 1000 }, undefined), null);
  assert.equal(savingsPercent({ currency: "CHF", amount: 1000 }, { currency: "SAT", amount: 9000 }), null);
  assert.equal(savingsPercent({ currency: "CHF", amount: 1000 }, { currency: "CHF", amount: 12000 }), null);
  assert.equal(savingsPercent({ currency: "CHF", amount: 1000 }, { currency: "CHF", amount: 13000 }), null);
});

test("the badge comes from the env prices, shown only when both are set", () => {
  const both = plansOffer({ ...SATS, HEIDI_PASS_30_CHF: "10", HEIDI_PASS_365_CHF: "90" }, true);
  assert.ok(both.on);
  assert.equal(both.on && both.savingsPercent, 25);
  // The franc price is what is shown, the payment is Bitcoin.
  assert.deepEqual(both.on && both.periods.map((p) => [p.id, p.rail, p.price]), [
    ["month", "bitcoin", { currency: "CHF", amount: 1000 }],
    ["year", "bitcoin", { currency: "CHF", amount: 9000 }],
  ]);
  const monthOnly = plansOffer({ HEIDI_SALES_ENABLED: "on", HEIDI_PASS_30_SATS: "1000", HEIDI_PASS_30_CHF: "10" }, true);
  assert.ok(monthOnly.on && monthOnly.savingsPercent === null && monthOnly.periods.length === 1);
  // A different price changes the number: nothing is typed into the page.
  const other = plansOffer({ ...SATS, HEIDI_PASS_30_CHF: "10", HEIDI_PASS_365_CHF: "60" }, true);
  assert.equal(other.on && other.savingsPercent, 50);
});

test("sales off, or no price, or no database: nothing is offered and there is no price to show", () => {
  const prices = { HEIDI_PASS_30_SATS: "1000", HEIDI_PASS_365_SATS: "9000", HEIDI_PASS_30_CHF: "10", HEIDI_PASS_365_CHF: "90" };
  assert.deepEqual(plansOffer(prices, true), { on: false }, "the switch is off");
  assert.deepEqual(plansOffer({ ...prices, HEIDI_SALES_ENABLED: "0" }, true), { on: false });
  assert.deepEqual(plansOffer({ HEIDI_SALES_ENABLED: "on" }, true), { on: false }, "no price");
  assert.deepEqual(plansOffer({ ...prices, HEIDI_SALES_ENABLED: "on" }, false), { on: false }, "no database");
  // Francs alone sell by card only with a Stripe key.
  assert.deepEqual(plansOffer({ HEIDI_SALES_ENABLED: "on", HEIDI_PASS_30_CHF: "10" }, true), { on: false });
  const card = plansOffer({ HEIDI_SALES_ENABLED: "on", HEIDI_PASS_30_CHF: "10", STRIPE_SECRET_KEY: "sk_test_x" }, true);
  assert.ok(card.on && card.periods[0]!.rail === "card");
});

test("the questions a day are read from the caps, not written in the cards", () => {
  assert.deepEqual(freeBenefits(caps({}))[0], { id: "questions", n: CAP_DEFAULTS.freeDaily });
  assert.equal(CAP_DEFAULTS.freeDaily, 100);
  assert.deepEqual(passBenefits(caps({}), { voice: false, model: false })[0], { id: "questions", n: CAP_DEFAULTS.passDaily });
  assert.deepEqual(freeBenefits(caps({ HEIDI_CAP_FREE_DAILY: "42" }))[0], { id: "questions", n: 42 });
  assert.deepEqual(passBenefits(caps({ HEIDI_CAP_PASS_DAILY: "77" }), { voice: false, model: false })[0], { id: "questions", n: 77 });
  // 0 switches the count off: the card says so rather than printing «0 questions».
  assert.deepEqual(freeBenefits(caps({ HEIDI_CAP_FREE_DAILY: "0" }))[0], { id: "noLimit" });
  assert.deepEqual(passBenefits(caps({ HEIDI_CAP_PASS_DAILY: "0" }), { voice: false, model: false })[0], { id: "noLimit" });
});

test("server voice and the stronger model are promised only where they exist", () => {
  const ids = (on: { voice: boolean; model: boolean }, env = {}) => passBenefits(caps(env), on).map((b) => b.id);
  assert.ok(!ids({ voice: false, model: false }).includes("voice"));
  assert.ok(!ids({ voice: false, model: false }).includes("model"));
  assert.ok(ids({ voice: true, model: true }).includes("voice"));
  assert.ok(ids({ voice: true, model: true }).includes("model"));
  assert.ok(!ids({ voice: true, model: false }, { HEIDI_CAP_PASS_VOICE_SECONDS: "0" }).includes("voice"), "voice with no seconds");
  const voice = passBenefits(caps({}), { voice: true, model: false }).find((b) => b.id === "voice");
  assert.deepEqual(voice, { id: "voice", minutes: CAP_DEFAULTS.passVoiceSeconds / 60 });
});

test("the plans page's counts are on the closed list, and nothing else is let in", () => {
  const known: Known = { scenes: new Map(), items: new Set(), sectors: new Set() };
  for (const step of ["plans:view", "plans:signup", "plans:checkout", "plans:paid"]) {
    assert.ok((GO as readonly string[]).includes(step), step);
    assert.equal(usageKey(`go:${step}`, known), `go:${step}`);
  }
  assert.equal(usageKey("go:plans:anything", known), null);
});

test("a count that cannot be written does not fail a payment", async () => {
  const seen: string[] = [];
  await countPlans("paid", async (key) => void seen.push(key));
  await countPlans("checkout", async () => {
    throw new Error("no database");
  });
  assert.deepEqual(seen, ["go:plans:paid"]);
});

test("the sign-in choice: saved with the account by default, an earlier choice kept as it is", () => {
  const device = "d".repeat(20);
  // Signed in after seeing what an account stores: on by default.
  assert.equal(syncStance(decodeSyncSetting(JSON.stringify({ on: true, device, savedChangedAt: null, by: "default" }))), "told");
  // Somebody who chose «keep on this device only», or chose to sync, is not changed by anything here.
  assert.equal(syncStance(decodeSyncSetting(JSON.stringify({ on: false, device, savedChangedAt: null }))), "off");
  assert.equal(syncStance(decodeSyncSetting(JSON.stringify({ on: true, device, savedChangedAt: null }))), "on");
  // The choice lives in Settings, not on the personal page.
  const card = readFileSync(new URL("../../app/[locale]/_components/profile/card.tsx", import.meta.url), "utf8");
  assert.match(card, /\{!kit\.signedIn && \(/);
  assert.ok(!/SyncLine t=\{t\.sync\} signedIn=\{kit\.signedIn\}/.test(card), "the signed-in choice is back on My space");
  const settings = readFileSync(new URL("../../app/[locale]/settings/page.tsx", import.meta.url), "utf8");
  assert.match(settings, /<Section id="privacy"/);
  assert.match(settings, /<SyncLine t=\{dict\.profile\.sync\} signedIn=\{Boolean\(session\?\.actorId\)\}/);
  // The default itself is untouched: the sign-in screen still switches it on.
  const sw = readFileSync(new URL("../../app/[locale]/_components/sync/sync-switch.ts", import.meta.url), "utf8");
  assert.match(sw, /export function turnSyncOnByDefault/);
});

let pg: PGlite;
let erase: typeof import("../domain/account/erase.ts");

before(async () => {
  pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const db = drizzle(pg, { schema });
  mock.module(new URL("../db/index.ts", import.meta.url).href, {
    namedExports: { db, getDb: () => db, dbConfigured: () => true, schema },
  });
  erase = await import("../domain/account/erase.ts");
});

after(async () => {
  await pg.close();
});

const run = async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];

test("an address is read tidy, kept once, and says nothing else", async () => {
  assert.deepEqual(readNotify({ email: " Anna@Example.ch ", locale: "fr" }), { ok: true, value: { email: "anna@example.ch", locale: "fr" } });
  assert.deepEqual(readNotify({ email: "anna@example.ch", locale: "xx" }), { ok: true, value: { email: "anna@example.ch", locale: "de" } });
  for (const email of ["", "anna", "a b@c.ch", 7, undefined]) assert.equal(readNotify({ email }).ok, false, String(email));
  await keepNotify(run, { email: "once@example.ch", locale: "en" });
  await keepNotify(run, { email: "once@example.ch", locale: "de" });
  const rows = await run("select * from pass_interest where email = $1", ["once@example.ch"]);
  assert.equal(rows.length, 1, "asking twice is not two rows");
  assert.deepEqual(Object.keys(rows[0]!).sort(), ["created_at", "email", "locale"], "nothing but the address, the language and the time");
});

test("deleting the account deletes the address it left, and only that one", async () => {
  await keepNotify(run, { email: "leaving@example.ch", locale: "en" });
  await keepNotify(run, { email: "staying@example.ch", locale: "en" });
  await erase.eraseActorData("actor-leaving", "Leaving@Example.ch");
  const left = (await run("select email from pass_interest order by email", [])).map((r) => r.email);
  assert.ok(!left.includes("leaving@example.ch"));
  assert.ok(left.includes("staying@example.ch"));
  assert.match(erase.ERASED.pass_interest, /deleted/);
});

test("the notify route is rate limited, keeps the answer the same and uses no third party", () => {
  const route = readFileSync(new URL("../../app/api/plans/notify/route.ts", import.meta.url), "utf8");
  assert.match(route, /allow\(notifyLimit, request, "pass-notify"\)/);
  assert.match(route, /keepNotify\(run, read\.value\)/);
  assert.ok(!/fetch\(|https?:\/\//.test(route.replace(/\/\*[\s\S]*?\*\//g, "")), "the route talks to somebody else");
});
