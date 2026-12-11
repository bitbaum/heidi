import { test, describe, mock, before, after } from "node:test";
import assert from "node:assert/strict";

/**
 * Who may call what, at the edge: every exchange route and the writing
 * buttons need an account; the tutor routes answer 404 while
 * `HEIDI_TUTORS_ENABLED` is off, before anything else is read, and need an
 * account once it is on. No database, no model.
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

  before(async () => {
    mock.module("../../../../lib/domain/stammtisch/session.ts", {
      namedExports: { caller: async () => ({ ok: false, status: 401, error: "sign in" }) },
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

  test("signed out: no profile, partner list, conversation, message, report or writing help", async () => {
    const answers = await Promise.all([
      home.GET(get()),
      profile.POST(post({ born: "1990-01-01", adult: true })),
      profile.PATCH(new Request("https://x.invalid/api", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ visible: false }) })),
      profile.DELETE(del()),
      conversations.POST(post({ to: "AAAAAAAAAAAA" })),
      one.GET(get(), conv),
      one.POST(post({ text: "Hoi" }), conv),
      report.POST(post({ profile: "AAAAAAAAAAAA", block: true })),
      assist.POST(post({ mode: "fix", draft: "Hallo" })),
    ]);
    for (const r of answers) assert.equal(r.status, 401);
  });

  test("a conversation id that is not an id is gone before anything is read", async () => {
    const bad = { params: Promise.resolve({ id: "../etc/passwd" }) };
    assert.equal((await one.GET(get(), bad)).status, 404);
    assert.equal((await one.POST(post({ text: "x" }), bad)).status, 404);
  });

  test("tutors flag OFF (the default): every tutor route is 404, signed in or not", async () => {
    delete process.env.HEIDI_TUTORS_ENABLED;
    for (const r of await Promise.all(tutorCalls())) assert.equal(r.status, 404);
    process.env.HEIDI_TUTORS_ENABLED = "0";
    for (const r of await Promise.all(tutorCalls())) assert.equal(r.status, 404);
  });

  test("tutors flag ON: the routes exist and ask for an account", async () => {
    process.env.HEIDI_TUTORS_ENABLED = "1";
    for (const r of await Promise.all(tutorCalls())) assert.equal(r.status, 401);
  });
});
