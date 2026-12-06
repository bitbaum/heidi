import { test, before } from "node:test";
import assert from "node:assert/strict";

/** The suggestion routes need an account, like every Stammtisch route: without one, 401 and nothing read. */
let me: typeof import("./me/route.ts");
let suggest: typeof import("./suggest/route.ts");

before(async () => {
  const { mock } = await import("node:test");
  mock.module("../../../lib/domain/stammtisch/session.ts", { namedExports: { caller: async () => ({ ok: false, status: 401 }) } });
  me = await import("./me/route.ts");
  suggest = await import("./suggest/route.ts");
});

test("sharing and suggestions refuse a visitor without an account", async () => {
  const post = (url: string, body: unknown = {}) => new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const a = await me.POST(post("http://x/api/stammtisch/me", { meet: true, interests: ["sport"] }));
  const b = await suggest.POST(post("http://x/api/stammtisch/suggest"));
  assert.equal(a.status, 401);
  assert.equal(b.status, 401);
  assert.deepEqual(await b.json(), { error: "sign-in" });
});
