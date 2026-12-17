import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { publishShare } from "./route.ts";
import type { ShareStore, SharedPhrase } from "../../../lib/domain/share/store.ts";
import { sealHolds, sealPhrase, withShareSeal } from "../../../lib/domain/share/seal.ts";
import type { Answer } from "../../../lib/domain/chat/types.ts";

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
const ON = { HEIDI_SHARE_PAGES: "1", BETTER_AUTH_SECRET: "a-test-secret-of-forty-characters-123456" };
const given: Answer = { mode: "produce", text: "You say «Guete Morge».", dialect: "Guete Morge!", dialectClean: true, dialectFlags: [], glosses: [], suggestions: [], model: "m" };
/** As the chat route sends it: sealed in the default course. */
const answer = withShareSeal(given, "How do you say good morning?", "gsw-zh", ON);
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

  test("an answer the chat route sealed is the only kind published: a made-up meaning is refused", async () => {
    assert.ok(answer.share, "the chat route seals a shareable answer");
    const store = memory();
    const unsealed = await publishShare(req({ answer: given, asked: "q", locale: "en" }, "198.51.100.11"), { store, env: ON });
    assert.equal(unsealed.status, 422);
    assert.equal(((await unsealed.json()) as { reason: string }).reason, "unsealed");
    const forged = { ...answer, local: "Heidi is closing; your account goes tonight." };
    const changed = await publishShare(req({ answer: forged, asked: "q", locale: "en" }, "198.51.100.11"), { store, env: ON });
    assert.equal(changed.status, 422, "the seal covers the meaning, not only the phrase");
    assert.equal(store.rows.length, 0);
  });

  test("a seal holds for its own course, phrase and meaning only", () => {
    const secret = ON.BETTER_AUTH_SECRET;
    const seal = sealPhrase(secret, "gsw-zh", "Guete Morge!", "Good morning.");
    assert.equal(sealHolds(secret, "gsw-zh", "Guete Morge!", "Good morning.", seal), true);
    assert.equal(sealHolds(secret, "de-ch", "Guete Morge!", "Good morning.", seal), false, "another course");
    assert.equal(sealHolds(secret, "gsw-zh", "Guete Morge!", "Good night.", seal), false, "another meaning");
    assert.equal(sealHolds("another-secret", "gsw-zh", "Guete Morge!", "Good morning.", seal), false, "another server");
    assert.equal(sealHolds(secret, "gsw-zh", "Guete Morge!", "Good morning.", 42), false);
  });

  test("nothing is sealed while share pages are off or there is no secret", () => {
    assert.equal(withShareSeal(given, "q", "gsw-zh", { BETTER_AUTH_SECRET: ON.BETTER_AUTH_SECRET }).share, undefined);
    assert.equal(withShareSeal(given, "q", "gsw-zh", { HEIDI_SHARE_PAGES: "1" }).share, undefined);
    assert.equal(withShareSeal({ ...given, mode: "understand" }, "q", "gsw-zh", ON).share, undefined, "an answer that cannot be shared carries no seal");
  });
});
