import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";

/**
 * The guest teaser through the real route, with the model mocked: a visitor
 * without an account gets an answer, exactly one more, and then the refusal
 * the chat turns into the sign-up prompt. A turn that brings no answer does
 * not use one up. No database (the guest count is the in-process store) and
 * no vendor.
 */
const ID = "0b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
let answer = true;
let route: typeof import("./route.ts");
let guest: typeof import("../../../lib/domain/chat/guest.ts");

before(async () => {
  guest = await import("../../../lib/domain/chat/guest.ts");
  mock.module("../../../lib/domain/chat/respond.ts", {
    namedExports: {
      respondInThread: async () => {
        if (!answer) return { status: "unconfigured" };
        guest.recordGuestCallForTest({ inputTokens: 1000, outputTokens: 200 });
        return { status: "answered", answer: { mode: "answer", text: "Grüezi", glosses: [], suggestions: [], model: "test" } };
      },
    },
  });
  route = await import("./route.ts");
});

function ask(cookie: string, stream = false) {
  return route.POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json", cookie, "x-forwarded-for": "203.0.113.7" },
      body: JSON.stringify({ input: "Wie sagt man guten Morgen?", locale: "de", ...(stream ? { stream: true } : {}) }),
    }),
  );
}

describe("a guest in the chat", () => {
  test("a first visit is answered and given its guest cookie", async () => {
    const res = await ask("");
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-heidi-guest-left"), "1");
    assert.match(res.headers.get("set-cookie") ?? "", /^heidi_guest=[0-9a-f-]{36};/);
  });

  test("a reply, exactly one more, then the sign-up refusal, streamed or not", async () => {
    const cookie = `heidi_guest=${ID}`;
    const first = await ask(cookie, true);
    assert.equal(first.status, 200);
    assert.equal(first.headers.get("x-heidi-guest-left"), "1");
    assert.equal(first.headers.get("set-cookie"), null, "a known guest is not given a new id");
    await first.text();
    const second = await ask(cookie);
    assert.equal(second.headers.get("x-heidi-guest-left"), "0");
    const third = await ask(cookie);
    assert.equal(third.status, 429);
    assert.equal(third.headers.get("x-heidi-limit"), "guest");
  });

  test("one role play goes to its feedback, and only then the card is asked for", async () => {
    const cookie = "heidi_guest=6b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
    const history: { authorId: string; body: string }[] = [];
    const say = async (input: string) => {
      const res = await route.POST(new Request("http://localhost/api/chat", { method: "POST", headers: { "content-type": "application/json", cookie, "x-forwarded-for": "203.0.113.9" }, body: JSON.stringify({ input, history, locale: "en" }) }));
      history.push({ authorId: "me", body: input }, { authorId: "heidi", body: "Grüezi" });
      return res;
    };
    const lines = ["Let us do a role-play. You are the baker, I am the customer. You start.", "Guten Tag.", "Ein Brot, bitte.", "Was kostet das?", "Hier, bitte."];
    for (const line of lines) assert.equal((await say(line)).headers.get("x-heidi-guest-left"), "1", line);
    const end = await say("End the role-play");
    assert.equal(end.status, 200);
    assert.equal(end.headers.get("x-heidi-guest-left"), "0");
    assert.equal((await ask(cookie)).status, 200, "the two ordinary answers are still theirs");
  });

  test("a turn with no answer gives the turn back", async () => {
    const cookie = "heidi_guest=1b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
    answer = false;
    assert.equal((await ask(cookie)).status, 503);
    assert.equal((await ask(cookie)).status, 503);
    answer = true;
    const res = await ask(cookie);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-heidi-guest-left"), "1", "the two failed turns did not count");
  });

  test("at the day's teaser ceiling a guest is told the free side rests, and no guest turn is used up", async () => {
    const cookie = "heidi_guest=2b4c2a5e-8f0d-4c1a-9e2b-3d4f5a6b7c8d";
    process.env.HEIDI_TEASER_DAILY_CEILING_CHF = "0";
    try {
      const paused = await ask(cookie);
      assert.equal(paused.status, 429);
      assert.equal(paused.headers.get("x-heidi-limit"), "paused");
      assert.equal(((await paused.json()) as { signUp: boolean }).signUp, true);
    } finally {
      delete process.env.HEIDI_TEASER_DAILY_CEILING_CHF;
    }
    // Lifted again: the paused turn used none of the guest's two answers.
    const after = await ask(cookie);
    assert.equal(after.status, 200);
    assert.equal(after.headers.get("x-heidi-guest-left"), "1");
  });
});
