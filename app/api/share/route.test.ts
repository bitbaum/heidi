import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { publishShare } from "./route.ts";
import type { ShareStore, SharedPhrase } from "../../../lib/domain/share/store.ts";

/** The publish route with an in-memory store: off by default, everything decided again on the server, nothing about the caller kept. */
function memory(): ShareStore & { rows: SharedPhrase[] } {
  const rows: SharedPhrase[] = [];
  return {
    rows,
    async publish(p) {
      const row = { ...p, slug: `s${rows.length + 1}`, createdAt: new Date().toISOString() };
      rows.push(row);
      return row;
    },
    async get(slug) {
      return rows.find((r) => r.slug === slug) ?? null;
    },
  };
}
const ON = { HEIDI_SHARE_PAGES: "1" };
const answer = { mode: "produce", text: "You say «Guete Morge».", dialect: "Guete Morge!", dialectClean: true, glosses: [], suggestions: [], model: "m" };
const req = (body: unknown, ip = "198.51.100.9") =>
  new Request("http://localhost/api/share", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) });

describe("publishing a phrase page", () => {
  test("off unless the owner turned it on", async () => {
    assert.equal((await publishShare(req({ answer, asked: "q", locale: "en" }), { store: memory(), env: {} })).status, 404);
  });

  test("a phrase answer is published and its path returned; the row holds no caller", async () => {
    const store = memory();
    const res = await publishShare(req({ answer, asked: "How do you say good morning?", locale: "en" }), { store, env: ON });
    assert.equal(res.status, 201);
    assert.deepEqual(await res.json(), { slug: "s1", path: "/en/sag/s1" });
    assert.deepEqual(Object.keys(store.rows[0]).sort(), ["course", "createdAt", "locale", "meaning", "meaningLang", "phrase", "slug"]);
    assert.equal(store.rows[0]!.course, "gsw-zh", "the default course when the request names none");
  });

  test("an answer about a received message is refused", async () => {
    const res = await publishShare(req({ answer: { ...answer, mode: "understand" }, asked: "q", locale: "en" }), { store: memory(), env: ON });
    assert.equal(res.status, 422);
  });

  test("a line the client calls clean is checked again, and one in the wrong variety is refused", async () => {
    const forged = { ...answer, dialect: "Guten Morgen, wie geht es Ihnen?", dialectClean: true };
    const res = await publishShare(req({ answer: forged, asked: "q", locale: "en" }, "198.51.100.10"), { store: memory(), env: ON });
    assert.equal(res.status, 422);
    assert.equal(((await res.json()) as { reason: string }).reason, "unchecked");
  });
});
