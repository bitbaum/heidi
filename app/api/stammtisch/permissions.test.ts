import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";

/**
 * Who may call what, at the edge: the table routes need an account, and the
 * owner's routes answer 404 to everybody else (so a stranger cannot even tell
 * they exist). No database, no model: the guards are the first thing each route does.
 */
describe("the Stammtisch routes' guards", () => {
  const id = "AAAAAAAAAAAAAAAA";
  const ctx = { params: Promise.resolve({ id }) };
  let tables: typeof import("./tables/route.ts");
  let one: typeof import("./tables/[id]/route.ts");
  let say: typeof import("./tables/[id]/say/route.ts");
  let report: typeof import("./tables/[id]/report/route.ts");
  let filters: typeof import("./tables/[id]/filters/route.ts");
  let ownerRules: typeof import("../owner/stammtisch/rules/route.ts");
  let ownerReports: typeof import("../owner/stammtisch/reports/route.ts");
  let ownerTry: typeof import("../owner/stammtisch/try/route.ts");

  before(async () => {
    mock.module("../../../lib/domain/stammtisch/session.ts", {
      namedExports: { caller: async () => ({ ok: false, status: 401 }) },
    });
    mock.module("../../../lib/domain/owner/session.ts", {
      namedExports: {
        ownerActor: async () => null,
        callerIsOwner: async () => false,
        notFound: () => new Response(null, { status: 404, headers: { "cache-control": "no-store" } }),
      },
    });
    tables = await import("./tables/route.ts");
    one = await import("./tables/[id]/route.ts");
    say = await import("./tables/[id]/say/route.ts");
    report = await import("./tables/[id]/report/route.ts");
    filters = await import("./tables/[id]/filters/route.ts");
    ownerRules = await import("../owner/stammtisch/rules/route.ts");
    ownerReports = await import("../owner/stammtisch/reports/route.ts");
    ownerTry = await import("../owner/stammtisch/try/route.ts");
  });

  const post = (body: unknown = {}) => new Request("https://x.invalid/api", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const get = () => new Request("https://x.invalid/api");

  test("signed out: no table can be asked for, read, joined, left, spoken at, reported or filtered", async () => {
    const answers = await Promise.all([
      tables.POST(post({ kind: "pair" })),
      one.GET(get(), ctx),
      one.POST(post(), ctx),
      one.DELETE(new Request("https://x.invalid/api", { method: "DELETE" }), ctx),
      say.POST(post({ text: "Hallo" }), ctx),
      report.POST(post({ seat: 1, reason: "insult" }), ctx),
      filters.POST(post({ ears: false }), ctx),
    ]);
    for (const r of answers) assert.equal(r.status, 401);
  });

  test("a table id that is not an id is gone before anything is read", async () => {
    const bad = { params: Promise.resolve({ id: "../etc/passwd" }) };
    assert.equal((await one.GET(get(), bad)).status, 404);
    assert.equal((await say.POST(post({ text: "x" }), bad)).status, 404);
  });

  test("the owner's rules, reports and trial are 404 for anybody who is not the owner", async () => {
    assert.equal((await ownerRules.GET(get())).status, 404);
    assert.equal((await ownerRules.POST(post({ reset: true }))).status, 404);
    assert.equal((await ownerReports.POST(post({ id: "x", resolution: "dismissed" }))).status, 404);
    assert.equal((await ownerTry.POST(post({ text: "Hallo" }))).status, 404);
  });
});
