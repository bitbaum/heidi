import { test, mock } from "node:test";
import assert from "node:assert/strict";

/**
 * The poll, with the database and the service mocked: what each outcome
 * becomes on the wire, and that a bad code or a malformed secret never
 * reaches the service at all.
 */
type Ask = { v: number | null; token?: string | null; host?: string | null };
const calls: { code: string; ask: Ask }[] = [];
let outcome: unknown = { kind: "same" };

mock.module(new URL("../../../../../lib/db/index.ts", import.meta.url).href, { namedExports: { dbConfigured: () => true } });
mock.module(new URL("../../../../../lib/db/run.ts", import.meta.url).href, { namedExports: { run: async () => [] } });
mock.module(new URL("../../../../../lib/domain/play/service.ts", import.meta.url).href, {
  namedExports: {
    pollRoom: async (_run: unknown, code: string, ask: Ask) => {
      calls.push({ code, ask });
      return outcome;
    },
  },
});

const { GET } = await import("./route.ts");
const SECRET = "a".repeat(32);

function poll(code: string, query = "", headers: Record<string, string> = {}) {
  return GET(new Request(`https://heidi.invalid/api/play/rooms/${code}${query}`, { headers }), { params: Promise.resolve({ code }) });
}

test("up to date is 204 with no body: the cheap answer every phone gets most of the time", async () => {
  outcome = { kind: "same" };
  const response = await poll("123456", "?v=7");
  assert.equal(response.status, 204);
  assert.equal(await response.text(), "");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(calls.at(-1), { code: "123456", ask: { v: 7, host: null, token: null } });
});

test("a moved room is the view; the host's count is its own small answer; a gone room is 404", async () => {
  outcome = { kind: "view", host: false, view: { v: 8, phase: "lobby" } };
  const view = await poll("123456", "?v=7", { "x-play-token": SECRET });
  assert.equal(view.status, 200);
  assert.deepEqual(await view.json(), { view: { v: 8, phase: "lobby" }, host: false });
  assert.equal(calls.at(-1)!.ask.token, SECRET);

  outcome = { kind: "count", answered: 3, players: 5 };
  const count = await poll("123456", "?v=8", { "x-play-host": SECRET });
  assert.deepEqual(await count.json(), { answered: 3, players: 5 });
  assert.equal(calls.at(-1)!.ask.host, SECRET);

  outcome = { kind: "gone" };
  const gone = await poll("123456");
  assert.equal(gone.status, 404);
  assert.deepEqual(await gone.json(), { error: "gone" });
  assert.equal(calls.at(-1)!.ask.v, null, "no version: the first poll");
});

test("a code that is not six digits never reaches the database; a malformed secret is dropped", async () => {
  const before = calls.length;
  for (const code of ["12345", "abcdef", "1234567"]) assert.equal((await poll(code)).status, 404);
  assert.equal(calls.length, before);

  outcome = { kind: "same" };
  await poll("123456", "?v=abc", { "x-play-host": "short", "x-play-token": "<script>" });
  assert.deepEqual(calls.at(-1)!.ask, { v: null, host: null, token: null });
});
