import { test, describe, mock, before, after } from "node:test";
import assert from "node:assert/strict";

/**
 * Who may call what, at the edge. While `HEIDI_EXCHANGE_ENABLED` is off (the
 * default) every exchange route and the writing buttons answer 404 before
 * anything is read; on, they need an account. The tutor routes answer 404
 * while either switch is off, and need an account once both are on. No
 * database, no model.
 */
describe("the language-exchange routes' guards", () => {
  const conv = { params: Promise.resolve({ id: "AAAAAAAAAAAAAAAA" }) };
  const table = { params: Promise.resolve({ id: "AAAAAAAAAAAA" }) };
  let home: typeof import("./route.ts");
  let profile: typeof import("./profile/route.ts");
  let conversations: typeof import("./conversations/route.ts");
  let one: typeof import("./conversations/[id]/route.ts");
  let report: typeof import("./report/route.ts");
  let assist: typeof import("../assist/route.ts");
  let tutors: typeof import("./tutors/route.ts");
  let tables: typeof import("./tutors/tables/route.ts");
  let seat: typeof import("./tutors/tables/[id]/route.ts");
  let review: typeof import("./tutors/review/route.ts");
  const before_ = process.env.HEIDI_TUTORS_ENABLED;
  const exchangeBefore = process.env.HEIDI_EXCHANGE_ENABLED;
  let asked = 0;

  before(async () => {
    mock.module("../../../../lib/domain/stammtisch/session.ts", {
      namedExports: {
        caller: async () => {
          asked += 1;
          return { ok: false, status: 401, error: "sign in" };
        },
      },
    });
    home = await import("./route.ts");
    profile = await import("./profile/route.ts");
    conversations = await import("./conversations/route.ts");
    one = await import("./conversations/[id]/route.ts");
    report = await import("./report/route.ts");
    assist = await import("../assist/route.ts");
    tutors = await import("./tutors/route.ts");
    tables = await import("./tutors/tables/route.ts");
    seat = await import("./tutors/tables/[id]/route.ts");
    review = await import("./tutors/review/route.ts");
  });
  after(() => {
    if (before_ === undefined) delete process.env.HEIDI_TUTORS_ENABLED;
    else process.env.HEIDI_TUTORS_ENABLED = before_;
    if (exchangeBefore === undefined) delete process.env.HEIDI_EXCHANGE_ENABLED;
    else process.env.HEIDI_EXCHANGE_ENABLED = exchangeBefore;
  });

  const post = (body: unknown = {}) => new Request("https://x.invalid/api", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const get = () => new Request("https://x.invalid/api");
  const del = () => new Request("https://x.invalid/api", { method: "DELETE" });
  const tutorCalls = () => [
    tutors.GET(get()),
    tutors.POST(post({ conduct: true })),
    tutors.DELETE(del()),
    tables.POST(post({ title: "x" })),
    seat.POST(post({ action: "request" }), table),
    review.POST(post({ tutor: "x", stars: 5 })),
  ];

  const exchangeCalls = () => [
    home.GET(get()),
    profile.POST(post({ born: "1990-01-01", adult: true })),
    profile.PATCH(new Request("https://x.invalid/api", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ visible: false }) })),
    profile.DELETE(del()),
    conversations.GET(get()),
    conversations.POST(post({ to: "AAAAAAAAAAAA" })),
    one.GET(get(), conv),
    one.GET(new Request("https://x.invalid/api?page=1&before=9"), conv),
    one.POST(post({ text: "Hoi", clientId: "m-client-0001", replyTo: 1 }), conv),
    // A reader's own marks (the messenger: read, pin, mute, a line off my screen, the conversation cleared).
    ...[{ read: 1 }, { pinned: true }, { muted: true }, { hide: 1 }, { clear: true }].map((mark) =>
      one.PATCH(new Request("https://x.invalid/api", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(mark) }), conv),
    ),
    assist.GET(get()),
    report.POST(post({ profile: "AAAAAAAAAAAA", block: true })),
    report.DELETE(new Request("https://x.invalid/api", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ profile: "AAAAAAAAAAAA" }) })),
    assist.POST(post({ mode: "fix", draft: "Hallo" })),
    assist.POST(post({ mode: "reply", conversation: "AAAAAAAAAAAAAAAA" })),
  ];

  test("exchange flag OFF (the default): every exchange route and the writing route is 404, and nobody's session is even read", async () => {
    for (const value of [undefined, "", "0", "false", "yes"]) {
      if (value === undefined) delete process.env.HEIDI_EXCHANGE_ENABLED;
      else process.env.HEIDI_EXCHANGE_ENABLED = value;
      asked = 0;
      for (const r of await Promise.all(exchangeCalls())) {
        assert.equal(r.status, 404, String(value));
        assert.equal(await r.text(), "", "an empty 404: nothing about the feature");
      }
      assert.equal(asked, 0, "refused before the session is read");
    }
  });

  test("exchange flag OFF: the tutor routes are 404 too, whatever the tutors flag says", async () => {
    delete process.env.HEIDI_EXCHANGE_ENABLED;
    process.env.HEIDI_TUTORS_ENABLED = "1";
    for (const r of await Promise.all(tutorCalls())) assert.equal(r.status, 404);
  });

  test("exchange flag ON, signed out: no profile, partner list, conversation, message, report or writing help", async () => {
    process.env.HEIDI_EXCHANGE_ENABLED = "1";
    asked = 0;
    for (const r of await Promise.all(exchangeCalls())) assert.equal(r.status, 401);
    assert.ok(asked > 0);
  });

  test("a conversation id that is not an id is gone before anything is read", async () => {
    process.env.HEIDI_EXCHANGE_ENABLED = "1";
    const bad = { params: Promise.resolve({ id: "../etc/passwd" }) };
    assert.equal((await one.GET(get(), bad)).status, 404);
    assert.equal((await one.POST(post({ text: "x" }), bad)).status, 404);
    assert.equal((await one.PATCH(new Request("https://x.invalid/api", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ clear: true }) }), bad)).status, 404);
  });

  test("tutors flag OFF (the default): every tutor route is 404, signed in or not, with the exchange on", async () => {
    process.env.HEIDI_EXCHANGE_ENABLED = "1";
    delete process.env.HEIDI_TUTORS_ENABLED;
    for (const r of await Promise.all(tutorCalls())) assert.equal(r.status, 404);
    process.env.HEIDI_TUTORS_ENABLED = "0";
    for (const r of await Promise.all(tutorCalls())) assert.equal(r.status, 404);
  });

  test("both flags ON: the tutor routes exist and ask for an account", async () => {
    process.env.HEIDI_EXCHANGE_ENABLED = "1";
    process.env.HEIDI_TUTORS_ENABLED = "1";
    for (const r of await Promise.all(tutorCalls())) assert.equal(r.status, 401);
  });
});
