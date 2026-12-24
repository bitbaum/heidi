import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import {
  GUEST_COOKIE,
  GUEST_TURNS_DEFAULT,
  countingTokens,
  guestCookie,
  guestTurns,
  memoryGuestStore,
  postgresGuestStore,
  readGuestId,
  recordGuestCallForTest,
  takeGuestTurn,
  SCENE_TURNS,
  withGuest,
} from "./guest.ts";
import { ROLEPLAY_TURNS } from "./roleplay-length.ts";

const ID = "0b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
const withCookie = (cookie: string) => new Request("http://localhost/api/chat", { method: "POST", headers: { cookie } });

describe("the guest id", () => {
  test("is read from its cookie, and anything that is not a UUID is ignored", () => {
    assert.equal(readGuestId(withCookie(`a=1; ${GUEST_COOKIE}=${ID}; b=2`)), ID);
    assert.equal(readGuestId(withCookie(`${GUEST_COOKIE}=../../etc`)), null);
    assert.equal(readGuestId(withCookie("other=1")), null);
  });

  test("the cookie is HttpOnly and Lax, and Secure only on https", () => {
    assert.match(guestCookie(ID, true), /HttpOnly; SameSite=Lax; Secure$/);
    assert.doesNotMatch(guestCookie(ID, false), /Secure/);
  });

  test("two answers by default; 0 switches the teaser off; nonsense keeps the default", () => {
    assert.equal(GUEST_TURNS_DEFAULT, 2);
    assert.equal(guestTurns({}), 2);
    assert.equal(guestTurns({ HEIDI_GUEST_TURNS: "0" }), 0);
    assert.equal(guestTurns({ HEIDI_GUEST_TURNS: "5" }), 5);
    assert.equal(guestTurns({ HEIDI_GUEST_TURNS: "-1" }), 2);
  });
});

describe("taking a guest turn", () => {
  test("a reply, exactly one more, then full", async () => {
    const store = memoryGuestStore();
    const req = withCookie(`${GUEST_COOKIE}=${ID}`);
    assert.deepEqual(await takeGuestTurn(req, store, { signedIn: false, ownKey: false, cap: 2 }), { kind: "taken", id: ID, fresh: false, left: 1 });
    assert.deepEqual(await takeGuestTurn(req, store, { signedIn: false, ownKey: false, cap: 2 }), { kind: "taken", id: ID, fresh: false, left: 0 });
    assert.deepEqual(await takeGuestTurn(req, store, { signedIn: false, ownKey: false, cap: 2 }), { kind: "full" });
  });

  test("a new browser gets an id it must be sent", async () => {
    const turn = await takeGuestTurn(withCookie(""), memoryGuestStore(), { signedIn: false, ownKey: false, cap: 2, newId: () => ID });
    assert.deepEqual(turn, { kind: "taken", id: ID, fresh: true, left: 1 });
    const res = withGuest(new Response("x"), turn, true);
    assert.equal(res.headers.get("x-heidi-guest-left"), "1");
    assert.match(res.headers.get("set-cookie") ?? "", new RegExp(`^${GUEST_COOKIE}=${ID};`));
  });

  test("signed in, a brought key, or the teaser off: not a guest turn", async () => {
    const store = memoryGuestStore();
    assert.deepEqual(await takeGuestTurn(withCookie(""), store, { signedIn: true, ownKey: false, cap: 2 }), { kind: "none" });
    assert.deepEqual(await takeGuestTurn(withCookie(""), store, { signedIn: false, ownKey: true, cap: 2 }), { kind: "none" });
    assert.deepEqual(await takeGuestTurn(withCookie(""), store, { signedIn: false, ownKey: false, cap: 0 }), { kind: "none" });
    assert.equal(store.rows.size, 0);
  });

  test("the address backstop: a new browser is asked first and leaves no row when refused", async () => {
    const store = memoryGuestStore();
    let asked = 0;
    const refuse = async () => (asked++, false);
    for (let i = 0; i < 5; i++) {
      assert.deepEqual(await takeGuestTurn(withCookie(""), store, { signedIn: false, ownKey: false, cap: 2, admit: refuse }), { kind: "full" });
    }
    assert.equal(asked, 5);
    assert.equal(store.rows.size, 0, "a script sending no cookie writes nothing");
  });

  test("the address backstop: a known guest whose answers are used up does not use up the address", async () => {
    const store = memoryGuestStore();
    const req = withCookie(`${GUEST_COOKIE}=${ID}`);
    let asked = 0;
    const admit = async () => (asked++, true);
    await takeGuestTurn(req, store, { signedIn: false, ownKey: false, cap: 1, admit });
    for (let i = 0; i < 5; i++) assert.deepEqual(await takeGuestTurn(req, store, { signedIn: false, ownKey: false, cap: 1, admit }), { kind: "full" });
    assert.equal(asked, 1, "asked once, for the turn that was taken");
  });

  test("the address backstop refusing a known guest gives their turn back", async () => {
    const store = memoryGuestStore();
    const req = withCookie(`${GUEST_COOKIE}=${ID}`);
    await takeGuestTurn(req, store, { signedIn: false, ownKey: false, cap: 2 });
    assert.deepEqual(await takeGuestTurn(req, store, { signedIn: false, ownKey: false, cap: 2, admit: async () => false }), { kind: "full" });
    assert.equal(store.rows.get(ID)?.turns, 1);
  });

  test("a store that cannot be reached lets the turn through rather than refuse a guest for our outage", async () => {
    const down = async () => { throw new Error("down"); };
    const broken = { ...memoryGuestStore(), take: down, takeScene: down };
    const turn = await takeGuestTurn(withCookie(`${GUEST_COOKIE}=${ID}`), broken, { signedIn: false, ownKey: false, cap: 2 });
    assert.equal(turn.kind, "taken");
  });
});

test("the tokens of a guest turn's calls are counted, and only inside it", async () => {
  recordGuestCallForTest({ inputTokens: 999, outputTokens: 999 });
  const { result, tokens } = await countingTokens(async () => {
    recordGuestCallForTest({ inputTokens: 1200, outputTokens: 300 });
    await new Promise((r) => setTimeout(r, 1));
    recordGuestCallForTest({ inputTokens: 800, outputTokens: undefined });
    return "ok";
  });
  assert.equal(result, "ok");
  assert.deepEqual(tokens, { calls: 2, input: 2000, output: 300 });
});

describe("the guest counter in Postgres", () => {
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const FILES = readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;

  before(async () => {
    db = new PGlite();
    for (const file of FILES) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  test("the migration only adds tables and indexes, never changes one", () => {
    const sql = readFileSync(new URL("0076_guest_usage_and_shared_phrases.sql", DIR), "utf8");
    assert.match(sql, /CREATE TABLE "guest_usage"/);
    assert.doesNotMatch(sql, /ALTER|DROP/i);
  });

  test("two turns, a refund gives one back, tokens add up, and two at once cannot both take the last", async () => {
    const store = postgresGuestStore(run);
    assert.equal(await store.take(ID, 2), 1);
    await store.refund(ID);
    assert.equal(await store.take(ID, 2), 1);
    const both = await Promise.all([store.take(ID, 2), store.take(ID, 2)]);
    assert.deepEqual(both.sort(), [2, null].sort());
    await store.spend(ID, { calls: 2, input: 1500, output: 400 });
    await store.spend(ID, { calls: 1, input: 500, output: 100 });
    const [row] = await run(`select turns, calls, input_tokens, output_tokens from guest_usage where guest_id = $1`, [ID]);
    assert.deepEqual(row, { turns: 2, calls: 3, input_tokens: 2000, output_tokens: 500 });
  });

  test("a turn given back that leaves a guest with nothing ever answered leaves no row", async () => {
    const store = postgresGuestStore(run);
    const other = "1b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
    assert.equal(await store.take(other, 2), 1);
    await store.refund(other);
    assert.deepEqual(await run(`select guest_id from guest_usage where guest_id = $1`, [other]), []);
    // A guest who was answered once keeps their row when a later turn fails.
    assert.equal(await store.take(other, 2), 1);
    await store.spend(other, { calls: 1, input: 10, output: 5 });
    assert.equal(await store.take(other, 2), 2);
    await store.refund(other);
    const [row] = await run(`select turns from guest_usage where guest_id = $1`, [other]);
    assert.deepEqual(row, { turns: 1 });
  });

  test("one role play: from its first line to the feedback, once, and the two answers stay", async () => {
    const store = postgresGuestStore(run);
    const id = "3b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
    const req = withCookie(`${GUEST_COOKIE}=${id}`);
    const at = (scene: "start" | "turn" | "hint" | "feedback") => takeGuestTurn(req, store, { signedIn: false, ownKey: false, cap: 2, scene });
    assert.equal(await store.takeScene(id, "turn"), false, "no scene runs yet");
    assert.deepEqual(await at("start"), { kind: "taken", id, fresh: false, left: 1, scene: true });
    for (let i = 1; i < ROLEPLAY_TURNS; i++) assert.equal((await at("turn") as { scene?: true }).scene, true, `turn ${i}`);
    assert.equal((await at("hint") as { scene?: true }).scene, true);
    // A line that brought no answer is given back.
    assert.equal(await store.takeScene(id, "turn"), true);
    await store.refundScene(id);
    assert.deepEqual(await at("feedback"), { kind: "taken", id, fresh: false, left: 0, scene: true }, "the card stands under the feedback");
    // A second role play uses the two ordinary answers, then the account is asked for.
    assert.deepEqual(await at("start"), { kind: "taken", id, fresh: false, left: 1 });
    assert.deepEqual(await at("turn"), { kind: "taken", id, fresh: false, left: 0 });
    assert.deepEqual(await at("turn"), { kind: "full" });
  });

  test("a scene that never ends is bounded, its feedback always has a place, and both stores agree", async () => {
    for (const store of [postgresGuestStore(run), memoryGuestStore()]) {
      const id = "4b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
      assert.equal(await store.takeScene(id, "start"), true);
      let lines = 0;
      while (await store.takeScene(id, "hint")) lines += 1;
      assert.equal(lines, SCENE_TURNS - 2);
      assert.equal(await store.takeScene(id, "feedback"), true);
      await store.refundScene(id);
      assert.equal(await store.takeScene(id, "turn"), false);
      assert.equal(await store.takeScene(id, "feedback"), true, "feedback that failed can be asked for again");
      assert.equal(await store.takeScene(id, "feedback"), false);
      const lone = "5b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
      assert.equal(await store.takeScene(lone, "start"), true);
      await store.refundScene(lone);
      assert.equal(await store.takeScene(lone, "start"), true, "a start that failed can be tried again");
    }
  });

  test("rows nobody used for a year are swept", async () => {
    const old = "2b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
    await run(`insert into guest_usage (guest_id, turns, calls, last_at) values ($1, 2, 2, now() - interval '400 days')`, [old]);
    // A clock far enough on that the hourly sweep is due in this process.
    const store = postgresGuestStore(run, () => Date.now() + 10 * 24 * 60 * 60_000);
    await store.take("3b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d", 2);
    await new Promise((r) => setTimeout(r, 20));
    assert.deepEqual(await run(`select guest_id from guest_usage where guest_id = $1`, [old]), []);
  });
});
