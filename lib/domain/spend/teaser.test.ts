import { test } from "node:test";
import assert from "node:assert/strict";
import { ceilingReached, teaserGate, teaserPaused, type TeaserVerdict } from "./teaser.ts";
import { memoryUsageStore, recordUsage, type Actor } from "./usage.ts";

/**
 * The teaser gate with an in-process store and no database: a guest's few
 * uses, the cookie for a new guest, the day's ceiling for guest and free,
 * and paying people never touched. No model is called anywhere here.
 */
const NOW = new Date("2026-12-17T10:00:00.000Z");
const GUEST_ID = "0b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
const NEW_ID = "11111111-2222-4333-8444-555555555555";
/** Each test its own address, so the per-address backstop of one never refuses another. */
let address = 0;
const request = (cookie = "") =>
  new Request("http://localhost/api/speaking/take", { method: "POST", headers: { cookie, "x-forwarded-for": `198.51.100.${++address}` } });
const guest: Actor = { kind: "guest", id: GUEST_ID, tier: "guest" };

function refusal(verdict: TeaserVerdict): { status: number; limit: string | null } | null {
  return verdict.ok ? null : { status: verdict.response.status, limit: verdict.response.headers.get("x-heidi-limit") };
}

test("a paying person and anybody on their own key pass untouched, whatever the ceiling", async () => {
  const deps = { store: memoryUsageStore(), env: { HEIDI_TEASER_DAILY_CEILING_CHF: "0" }, now: NOW };
  for (const tier of ["plus", "max"] as const) {
    const verdict = await teaserGate(request(), { feature: "speaking", accountId: "p", tier, ownKey: false }, deps);
    assert.ok(verdict.ok);
    assert.deepEqual(verdict.actor, { kind: "account", id: "p", tier });
  }
  assert.ok((await teaserGate(request(), { feature: "speaking", accountId: "f", tier: "free", ownKey: true }, deps)).ok);
  assert.ok((await teaserGate(request(), { feature: "speaking", accountId: null, tier: "free", ownKey: true }, deps)).ok);
  assert.equal(await teaserPaused({ tier: "plus", ownKey: false, signedIn: true }, "chat", deps), null);
});

test("a guest has two speaking checks, then is asked to make a free account; other features count apart", async () => {
  const store = memoryUsageStore();
  const deps = { store, env: {}, now: NOW };
  const ask = () => teaserGate(request(`heidi_guest=${GUEST_ID}`), { feature: "speaking", accountId: null, tier: "free", ownKey: false }, deps);
  const first = await ask();
  assert.ok(first.ok);
  assert.equal(first.guestId, GUEST_ID);
  await recordUsage(guest, "speaking", { uses: 1 }, { store, now: NOW });
  assert.ok((await ask()).ok);
  await recordUsage(guest, "speaking", { uses: 1 }, { store, now: NOW });
  assert.deepEqual(refusal(await ask()), { status: 429, limit: "guest" });
  const body = await ((await ask()) as { ok: false; response: Response }).response.json();
  assert.deepEqual({ limit: body.limit, feature: body.feature, signUp: body.signUp }, { limit: "guest", feature: "speaking", signUp: true });
  // Reading is its own teaser: one text, untouched by the speaking checks.
  assert.ok((await teaserGate(request(`heidi_guest=${GUEST_ID}`), { feature: "reading", accountId: null, tier: "free", ownKey: false }, deps)).ok);
});

test("a guest's tries are for the life of the cookie, not a day", async () => {
  const store = memoryUsageStore();
  await recordUsage(guest, "reading", { uses: 1 }, { store, now: new Date("2026-11-01T10:00:00Z") });
  const verdict = await teaserGate(request(`heidi_guest=${GUEST_ID}`), { feature: "reading", accountId: null, tier: "free", ownKey: false }, { store, env: {}, now: NOW });
  assert.deepEqual(refusal(verdict), { status: 429, limit: "guest" });
});

test("a browser without the cookie is given one with the answer; a known guest is not given a new one", async () => {
  const deps = { store: memoryUsageStore(), env: {}, now: NOW, newId: () => NEW_ID, secure: true };
  const fresh = await teaserGate(request(), { feature: "speaking", accountId: null, tier: "free", ownKey: false }, deps);
  assert.ok(fresh.ok);
  assert.equal(fresh.guestId, NEW_ID);
  assert.match(fresh.seal(new Response("ok")).headers.get("set-cookie") ?? "", new RegExp(`^heidi_guest=${NEW_ID};.*HttpOnly.*Secure`));
  const known = await teaserGate(request(`heidi_guest=${GUEST_ID}`), { feature: "speaking", accountId: null, tier: "free", ownKey: false }, deps);
  assert.ok(known.ok);
  assert.equal(known.seal(new Response("ok")).headers.get("set-cookie"), null);
});

test("a feature a guest has none of asks for an account at once", async () => {
  const verdict = await teaserGate(request(), { feature: "voice", accountId: null, tier: "free", ownKey: false }, { store: memoryUsageStore(), env: {}, now: NOW });
  assert.deepEqual(refusal(verdict), { status: 429, limit: "guest" });
  const off = await teaserGate(request(), { feature: "speaking", accountId: null, tier: "free", ownKey: false }, { store: memoryUsageStore(), env: { HEIDI_GUEST_SPEAKING: "0" }, now: NOW });
  assert.deepEqual(refusal(off), { status: 429, limit: "guest" });
});

test("the ceiling: once the teasers' billed cost reaches it, guests and free accounts pause until the next UTC day", async () => {
  const store = memoryUsageStore();
  const env = { HEIDI_TEASER_DAILY_CEILING_CHF: "0.10" };
  const free = () => teaserGate(request(), { feature: "dictation", accountId: "free-1", tier: "free", ownKey: false }, { store, env, now: NOW });
  assert.ok((await free()).ok);
  // A free account's clips cost 0.06 francs, a guest's 0.04: 0.10 in all, the ceiling.
  await recordUsage({ kind: "account", id: "free-1", tier: "free" }, "dictation", { uses: 1, billed: 60_000 }, { store, now: NOW });
  await recordUsage(guest, "dictation", { uses: 1, billed: 40_000 }, { store, now: NOW });
  // A paying person's cost is not a teaser's and never counts towards it.
  await recordUsage({ kind: "account", id: "plus-1", tier: "plus" }, "chat", { uses: 1, billed: 5_000_000 }, { store, now: NOW });
  const later = new Date(NOW.getTime() + 60_000);
  const paused = await teaserGate(request(), { feature: "dictation", accountId: "free-1", tier: "free", ownKey: false }, { store, env, now: later });
  assert.deepEqual(refusal(paused), { status: 429, limit: "paused" });
  assert.equal(((await (paused as { ok: false; response: Response }).response.json()) as { signUp: boolean }).signUp, false);
  const guestPaused = await teaserGate(request(`heidi_guest=${GUEST_ID}`), { feature: "speaking", accountId: null, tier: "free", ownKey: false }, { store, env, now: later });
  assert.deepEqual(refusal(guestPaused), { status: 429, limit: "paused" });
  assert.ok((await teaserGate(request(), { feature: "dictation", accountId: "plus-1", tier: "plus", ownKey: false }, { store, env, now: later })).ok, "paying people are unaffected");
  assert.equal(await ceilingReached({ store, env, now: new Date("2026-12-18T00:00:01Z") }), false, "a new day, a new allowance");
});

test("on the list basis, the free links' list price counts too", async () => {
  const store = memoryUsageStore();
  await recordUsage(guest, "chat", { uses: 1, billed: 0, list: 2_000_000 }, { store, now: NOW });
  assert.equal(await ceilingReached({ store, env: { HEIDI_TEASER_DAILY_CEILING_CHF: "1" }, now: NOW }), false);
  assert.equal(await ceilingReached({ store, env: { HEIDI_TEASER_DAILY_CEILING_CHF: "1", HEIDI_TEASER_CEILING_BASIS: "list" }, now: new Date(NOW.getTime() + 1) }), true);
});

test("no ceiling set to off; a ceiling of 0 pauses every teaser; the chat's own check says so with the right way on", async () => {
  const store = memoryUsageStore();
  assert.equal(await ceilingReached({ store, env: { HEIDI_TEASER_DAILY_CEILING_CHF: "off" }, now: NOW }), false);
  const paused = await teaserPaused({ tier: "free", ownKey: false, signedIn: false }, "chat", { store: memoryUsageStore(), env: { HEIDI_TEASER_DAILY_CEILING_CHF: "0" }, now: NOW });
  assert.equal(paused?.status, 429);
  assert.equal(paused?.headers.get("x-heidi-limit"), "paused");
  assert.equal(((await paused?.json()) as { signUp: boolean }).signUp, true);
});

test("a store that cannot be read lets the use through: nobody is refused for our outage", async () => {
  const broken = { ...memoryUsageStore(), usesOf: async () => Promise.reject(new Error("down")), teaserSpent: async () => Promise.reject(new Error("down")) };
  const verdict = await teaserGate(request(`heidi_guest=${GUEST_ID}`), { feature: "speaking", accountId: null, tier: "free", ownKey: false }, { store: broken, env: {}, now: NOW });
  assert.ok(verdict.ok);
});

test("the ceiling's sum is read once every few seconds, not on every request", async () => {
  const store = memoryUsageStore();
  let reads = 0;
  const counting = { ...store, teaserSpent: async (day: string, basis: "billed" | "list") => (reads++, store.teaserSpent(day, basis)) };
  for (let i = 0; i < 5; i++) await ceilingReached({ store: counting, env: {}, now: new Date(NOW.getTime() + i * 1000) });
  assert.equal(reads, 1);
  await ceilingReached({ store: counting, env: {}, now: new Date(NOW.getTime() + 30_000) });
  assert.equal(reads, 2);
});
