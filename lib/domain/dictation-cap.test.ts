import { test, mock, before } from "node:test";
import assert from "node:assert/strict";

/**
 * The dictation ceiling for somebody without a pass, through the teaser gate
 * (`spend/teaser.ts`): a guest's three clips, a free account's clips written
 * under the account at the clip price, and the day's ceiling. No database,
 * no vendor: the pass lookup is mocked to "no pass".
 */
let gate: typeof import("./dictation-cap.ts");
let usage: typeof import("./spend/usage.ts");

before(async () => {
  mock.module("../pay/service.ts", { namedExports: { callerPassHolder: async () => null } });
  gate = await import("./dictation-cap.ts");
  usage = await import("./spend/usage.ts");
});

let address = 0;
const request = (cookie = "") => new Request("http://localhost/api/transcribe", { method: "POST", headers: { cookie, "x-forwarded-for": `192.0.2.${++address}` } });
const GUEST = "3c4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";

test("a guest has three server clips, then is asked to make a free account", async () => {
  const store = usage.memoryUsageStore();
  const deps = { store, env: {}, signedIn: async () => null };
  for (let i = 0; i < 3; i++) assert.equal(await gate.dictationGate(request(`heidi_guest=${GUEST}`), deps), null, `clip ${i + 1}`);
  const refused = await gate.dictationGate(request(`heidi_guest=${GUEST}`), deps);
  assert.equal(refused?.status, 429);
  assert.equal(refused?.headers.get("x-heidi-limit"), "guest");
  assert.equal(await store.usesOf({ kind: "guest", id: GUEST }, "dictation"), 3);
});

test("a free account's clip is written under the account, at the owner's clip price", async () => {
  const store = usage.memoryUsageStore();
  const deps = { store, env: { HEIDI_DICTATION_CHF_PER_CLIP: "0.002" }, signedIn: async () => "free-1" };
  assert.equal(await gate.dictationGate(request(), deps), null);
  const [row] = [...store.rows.values()];
  assert.deepEqual({ actor: row?.actor, units: row?.units, billed: row?.billed }, { actor: { kind: "account", id: "free-1", tier: "free" }, units: 1, billed: 2_000 });
});

test("at the day's teaser ceiling a free account's clips pause", async () => {
  const deps = { store: usage.memoryUsageStore(), env: { HEIDI_TEASER_DAILY_CEILING_CHF: "0" }, signedIn: async () => "free-2" };
  const refused = await gate.dictationGate(request(), deps);
  assert.equal(refused?.status, 429);
  assert.equal(refused?.headers.get("x-heidi-limit"), "paused");
});
