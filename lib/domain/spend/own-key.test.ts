import { test } from "node:test";
import assert from "node:assert/strict";
import { readByok } from "../model/byok.ts";
import { metered, ownKeyServes, recordCallForTest } from "./gate.ts";
import type { SpendMeter } from "./meter.ts";
import { DEFAULT_OWN_CAP_USD, ownCapMicro, ownHoldMicro, ownKeyId } from "./own-key.ts";

const KEY = "sk-ant-test-not-a-real-key-000000";
const BYOK = { provider: "anthropic" as const, key: KEY, model: "claude-sonnet-4-5", capUsd: 3 };

/** A meter that keeps its rows in memory, with the same rule as `meter.ts`: a hold fits or is refused. */
function fakeMeter() {
  const rows: { id: string; actorId: string; micro: number; payer: string; state: string; models?: readonly string[] }[] = [];
  const meter = {
    async state(actorId: string, _now?: Date, payer = "heidi") {
      return { spent: rows.filter((r) => r.actorId === actorId && r.payer === payer && r.state !== "released").reduce((a, r) => a + r.micro, 0), resetsAt: null };
    },
    async reserve(actorId: string, _kind: string, micro: number, cap: number, _now?: Date, opts: { payer?: string } = {}) {
      const payer = opts.payer ?? "heidi";
      const { spent } = await meter.state(actorId, undefined, payer);
      if (spent + micro > cap) return { ok: false as const, spent, resetsAt: new Date("2027-01-13T00:00:00Z") };
      const id = String(rows.length + 1);
      rows.push({ id, actorId, micro, payer, state: "held" });
      return { ok: true as const, id, spent: spent + micro };
    },
    async settle(id: string, micro: number, _now?: Date, models: readonly string[] = []) {
      const row = rows.find((r) => r.id === id && r.state === "held");
      if (row) Object.assign(row, { micro, state: micro > 0 ? "committed" : "released", models });
    },
  };
  return { rows, meter: meter as unknown as SpendMeter };
}

test("the ledger's name for a key is one-way and stable", () => {
  assert.equal(ownKeyId(KEY), ownKeyId(` ${KEY} `));
  assert.notEqual(ownKeyId(KEY), ownKeyId(`${KEY}x`));
  assert.ok(!ownKeyId(KEY).includes(KEY.slice(8, 20)));
  assert.match(ownKeyId(KEY), /^key:[0-9a-f]{32}$/);
});

test("the limit: the reader's, within range; the default when none was set", () => {
  const read = (extra: object) => {
    const got = readByok({ provider: "anthropic", key: KEY, model: "m", ...extra });
    assert.ok(got.ok);
    return got.config.capUsd;
  };
  assert.equal(read({}), DEFAULT_OWN_CAP_USD);
  assert.equal(read({ capUsd: 7.5 }), 7.5);
  assert.equal(read({ capUsd: 0 }), 0.01);
  assert.equal(read({ capUsd: 1e9 }), 500);
  assert.equal(read({ capUsd: "lots" }), DEFAULT_OWN_CAP_USD);
});

test("a call on the reader's key is held against THEIR limit and settled to what the vendor reported", async () => {
  const { rows, meter } = fakeMeter();
  let usedKey: unknown = "unset";
  const { result, meter: note } = await metered(
    { actorId: "a1", tier: "plus", byok: BYOK },
    "chat",
    async (_tier, own) => {
      usedKey = own;
      recordCallForTest({ t: 0, app: "HEIDI", provider: "anthropic", model: BYOK.model, outcome: "served", paid: false, byok: true, inputTokens: 1000, outputTokens: 500 });
      return "answer";
    },
    { meter, database: true },
  );
  assert.equal(result, "answer");
  assert.equal(note, null);
  assert.deepEqual(usedKey, BYOK, "the key was used");
  assert.equal(rows.length, 1);
  assert.equal(rows[0]!.payer, "own-key");
  assert.equal(rows[0]!.actorId, ownKeyId(KEY));
  assert.equal(rows[0]!.state, "committed");
  assert.ok(rows[0]!.micro > 0 && rows[0]!.micro < ownHoldMicro(BYOK, { tokens: { input: 30_000, output: 4_000 }, calls: 3 }));
  assert.deepEqual(rows[0]!.models, [BYOK.model]);
});

test("over the limit the key is NOT used: the turn runs as if no key were brought, and says so", async () => {
  const { rows, meter } = fakeMeter();
  // A limit smaller than one turn's worst case.
  const tiny = { ...BYOK, capUsd: 0.01 };
  let usedKey: unknown = "unset";
  let servedAs: string | null = null;
  const { meter: note } = await metered(
    { actorId: "a1", tier: "free", byok: tiny },
    "chat",
    async (tier, own) => {
      usedKey = own;
      servedAs = tier;
      return "free answer";
    },
    { meter, database: true },
  );
  assert.equal(usedKey, undefined, "the key was not used");
  assert.equal(servedAs, "free");
  assert.deepEqual(note, { state: "own-spent", resetsAt: "2027-01-13T00:00:00.000Z", capUsd: 0.01 });
  assert.equal(rows.length, 0, "nothing was held");
  assert.ok(ownCapMicro(tiny) < ownHoldMicro(tiny, { tokens: { input: 30_000, output: 4_000 }, calls: 3 }));
});

test("without a database the limit cannot hold across requests, so the key is not used", async () => {
  let usedKey: unknown = "unset";
  const { meter: note } = await metered({ actorId: null, tier: "free", byok: BYOK }, "chat", async (_t, own) => ((usedKey = own), "x"), { database: false });
  assert.equal(usedKey, undefined);
  assert.equal(note?.state, "own-unavailable");
});

test("Heidi's own francs and a reader's dollars are separate counts", async () => {
  const { meter } = fakeMeter();
  await meter.reserve("same-id", "chat", 900, 1000, undefined, { payer: "own-key" });
  assert.equal((await meter.state("same-id")).spent, 0, "Heidi's window does not see the reader's dollars");
  assert.equal((await meter.state("same-id", undefined, "own-key")).spent, 900);
});

test("only a key that will really be used is exempt from the free counts", async () => {
  // Found 2026-12-31: a well-formed key with a one-cent limit skipped the day's allowance,
  // the guest count and the teaser ceiling, and was then answered on the free route, without end.
  const { meter } = fakeMeter();
  const deps = { meter, database: true };
  assert.equal(await ownKeyServes(BYOK, "chat", deps), true, "a key with room is the reader's own turn");
  assert.equal(await ownKeyServes({ ...BYOK, capUsd: 0.01 }, "chat", deps), false, "no room for one turn: an ordinary, counted turn");
  assert.equal(await ownKeyServes({ ...BYOK, key: "" }, "chat", deps), false);
  assert.equal(await ownKeyServes(undefined, "chat", deps), false);
  assert.equal(await ownKeyServes(BYOK, "chat", { meter, database: false }), false, "uncountable: the key is not used, so not exempt");
});

test("a key whose limit is spent stops being exempt", async () => {
  const { rows, meter } = fakeMeter();
  const deps = { meter, database: true };
  rows.push({ id: "x", actorId: ownKeyId(KEY), micro: ownCapMicro(BYOK), payer: "own-key", state: "committed" });
  assert.equal(await ownKeyServes(BYOK, "chat", deps), false);
});
