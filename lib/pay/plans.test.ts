import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.ts";
import { CAP_DEFAULTS, caps } from "../config/caps.ts";
import { plansOffer, savingsPercent } from "./plans.ts";
import { freeBenefits, paidBenefits } from "./plan-cards.ts";
import { keepNotify, readNotify } from "./pass-notify.ts";
import { countPlans } from "./plans-count.ts";
import { ACTIVE_COURSE } from "../course/registry.ts";
import { GO, usageKey, type Known } from "../domain/usage/keys.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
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
  assert.deepEqual(freeBenefits(caps({ HEIDI_CAP_FREE_DAILY: "42" }))[0], { id: "questions", n: 42 });
  // 0 switches the count off: the card says so rather than printing «0 questions».
  assert.deepEqual(freeBenefits(caps({ HEIDI_CAP_FREE_DAILY: "0" }))[0], { id: "noLimit" });
});

test("both paid cards have one shape, with their allowances computed from the effective caps", () => {
  const plus = paidBenefits("plus", {}, { model: false, voice: true });
  const max = paidBenefits("max", {}, { model: false, recordings: false, voice: true });
  assert.deepEqual(plus, [
    { id: "questions", n: 300 },
    { id: "voice", minutes: 20, soon: false },
    { id: "dictation", n: 300, freeDaily: 10 },
    { id: "below" },
  ]);
  assert.deepEqual(max, [
    { id: "questions", n: 900 },
    { id: "voice", minutes: 60, soon: false },
    { id: "dictation", n: 600, freeDaily: 10 },
    { id: "review", days: 7 },
    { id: "model", soon: true },
    { id: "recordings", soon: true },
    { id: "below" },
  ]);
  // The same lines in the same order, then what only Max has.
  assert.deepEqual(
    max.map((b) => b.id).filter((id) => plus.some((p) => p.id === id)),
    plus.map((b) => b.id),
  );
});

test("a paid card never shows less than the tier below, whatever the environment says", () => {
  const n = (tier: "plus" | "max", env: Record<string, string>) => paidBenefits(tier, env, { model: false }).find((b) => b.id === "questions");
  // Plus set below Free: the card shows Free's number, and the count is the same (`caps.ts`).
  assert.deepEqual(n("plus", { HEIDI_CAP_PASS_DAILY: "60" }), { id: "questions", n: 100 });
  assert.deepEqual(n("max", { HEIDI_CAP_MAX_DAILY: "50" }), { id: "questions", n: 300 });
  // No count is a line of its own, never «0 questions».
  assert.equal(paidBenefits("plus", { HEIDI_CAP_PASS_DAILY: "0" }, { model: false })[0]?.id, "noLimit");
  // Plus dictation per 30 days is never below Free's 10 a day over the same 30.
  const dictation = (env: Record<string, string>) => paidBenefits("plus", env, { model: false }).find((b) => b.id === "dictation");
  assert.deepEqual(dictation({ HEIDI_CAP_PASS_DICTATION: "50" }), { id: "dictation", n: 300, freeDaily: 10 });
  assert.deepEqual(dictation({ HEIDI_CAP_PASS_DICTATION: "500" }), { id: "dictation", n: 500, freeDaily: 10 });
  // No server voice: no voice line.
  assert.ok(!paidBenefits("plus", { HEIDI_CAP_PASS_VOICE_SECONDS: "0" }, { model: false }).some((b) => b.id === "voice"));
});

test("the model is promised on Plus only where it is there, and on Max as «soon» until it is", () => {
  assert.ok(!paidBenefits("plus", {}, { model: false }).some((b) => b.id === "model"));
  assert.deepEqual(
    paidBenefits("plus", {}, { model: true }).find((b) => b.id === "model"),
    { id: "model", soon: false },
  );
  assert.deepEqual(
    paidBenefits("max", {}, { model: true, recordings: false }).find((b) => b.id === "model"),
    { id: "model", soon: false },
  );
});

test("while the paid server voice is off, its minutes are «coming», never promised as there", () => {
  for (const tier of ["plus", "max"] as const) {
    assert.deepEqual(paidBenefits(tier, {}, { model: false }).find((b) => b.id === "voice"), { id: "voice", minutes: tier === "plus" ? 20 : 60, soon: true });
  }
});

test("the free card says Heidi's own voice is not part of it", () => {
  for (const locale of LOCALES) {
    const line = getDictionary(locale).plans.freeVoice;
    assert.ok(/Plus/.test(line) && /Max/.test(line), `${locale}: ${line}`);
  }
});

test("the plans page's steps are funnel steps now: the old path keys are refused", () => {
  const known: Known = { scenes: new Map(), items: new Set(), sectors: new Set() };
  for (const step of ["plans:view", "plans:signup", "plans:checkout", "plans:paid"]) {
    assert.ok(!(GO as readonly string[]).includes(step), step);
    assert.equal(usageKey(`go:${step}`, known), null);
  }
});

test("a checkout and a payment are funnel steps under the pass bought, and a count that cannot be written does not fail a payment", async () => {
  const steps: string[] = [];
  await countPlans("paid", "max-year", async (step, course, audience) => void steps.push(`${step}:${course}:${audience}`));
  await countPlans("checkout", "month", async (step, course, audience) => void steps.push(`${step}:${course}:${audience}`));
  await countPlans("checkout", "plus-month", async () => {
    throw new Error("no database");
  });
  // A Max plan is Max; a one-time pass is Plus.
  assert.deepEqual(steps, [`paid:${ACTIVE_COURSE.id}:max`, `checkout_start:${ACTIVE_COURSE.id}:plus`]);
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
  // Signed in, the line is a status with one quiet link, never a two-button question.
  const line = readFileSync(new URL("../../app/[locale]/_components/profile/sync-line.tsx", import.meta.url), "utf8");
  assert.match(line, /const saved = keepsWithAccount\(setting, true\)/);
  assert.ok(!/data-sync-notice|acceptSyncDefault|<button[^>]*PRIMARY/.test(line), "the default state is a question again");
  assert.equal((line.match(/<button /g) ?? []).length, 2, "one quiet link per state");
  // The default itself is untouched: the sign-in screen still switches it on.
  const sw = readFileSync(new URL("../../app/[locale]/_components/sync/sync-switch.ts", import.meta.url), "utf8");
  assert.match(sw, /export function turnSyncOnByDefault/);
});

let pg: PGlite;
let erase: typeof import("../domain/account/erase.ts");

test("settings has one where-to-keep control and one separate delete; the stored choice still reads", () => {
  const section = readFileSync(new URL("../../app/[locale]/settings/sync-section.tsx", import.meta.url), "utf8");
  assert.ok(!/turnSyncOn|t\.turnOn|t\.turnOff/.test(section), "a second switch is back in Settings");
  assert.match(section, /turnSyncOff\(true\)/);
  // An existing «keep on this device only» (heidi.sync.v1, on:false) stays off, not ask, not on.
  const device = "d".repeat(20);
  assert.equal(syncStance(decodeSyncSetting(JSON.stringify({ on: false, device, savedChangedAt: null }))), "off");
});

test("the bottom bar is hidden on /plans and /settings and the menu lists Plans near the top", () => {
  const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /body:has\(\[data-chrome="plans"\], \[data-chrome="settings"\]\) \[data-dock="heidi"\] \[data-dock-launcher\] \{\s*display: none;/);
  for (const page of ["plans", "settings"]) {
    assert.match(readFileSync(new URL(`../../app/[locale]/${page}/page.tsx`, import.meta.url), "utf8"), new RegExp(`data-chrome="${page}"`));
  }
  const menu = readFileSync(new URL("../../app/[locale]/_components/shell/menu-sheet.tsx", import.meta.url), "utf8");
  assert.ok(menu.indexOf('href(locale, "plans")') < menu.indexOf("data-menu-orgs"), "Plans is after the organisations");
});

test("no language calls the plans «prices» while there are none to show", () => {
  assert.equal(getDictionary("de").nav.plans, "Pläne");
  assert.equal(getDictionary("gsw").nav.plans, "Plän");
  for (const locale of LOCALES) assert.doesNotMatch(getDictionary(locale).nav.plans, /Preis|Priis|Prix|Prezz|Тариф/i, locale);
});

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

test("the pass's question line is plain words in every language, with the count and no route jargon", () => {
  const jargon = /route|voie|percorso|via dal|маршрут/i;
  for (const locale of LOCALES) {
    const t = getDictionary(locale).plans;
    assert.match(t.passQuestions, /\{n\}/, `${locale}: the count comes from config`);
    assert.doesNotMatch(t.passQuestions, jargon, `${locale}: ${t.passQuestions}`);
    assert.doesNotMatch(t.passNoLimit, jargon, `${locale}: ${t.passNoLimit}`);
  }
});

test("a paid card lists nothing the tier below already has", () => {
  // Plus's review comes as often as Free's: not a Plus line. Max's comes weekly: a Max line.
  assert.ok(!paidBenefits("plus", {}, { model: false }).some((b) => b.id === "review"));
  assert.deepEqual(paidBenefits("max", {}, { model: false }).find((b) => b.id === "review"), { id: "review", days: 7 });
});
