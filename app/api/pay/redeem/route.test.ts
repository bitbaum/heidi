import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const outcomes: Record<string, unknown> = {
  unknown: { outcome: "unknown" },
  used: { outcome: "used" },
  granted: { outcome: "granted", entitlement: { expiresAt: "2030-01-01T00:00:00.000Z" } },
};

let outcome = "unknown";
let mocked = false;

async function redeem(kind: string) {
  outcome = kind;
  if (!mocked) {
    mocked = true;
    mock.module(new URL("../../../../lib/domain/actor.ts", import.meta.url).href, {
      namedExports: { requireActor: async () => ({ ok: true, actorId: "a1" }) },
    });
    mock.module(new URL("../../../../lib/domain/limits.ts", import.meta.url).href, {
      namedExports: { allow: async () => ({ allowed: true }), passRedeem: {}, tooMany: () => new Response(null, { status: 429 }) },
    });
    mock.module(new URL("../../../../lib/pay/codes.ts", import.meta.url).href, {
      namedExports: { codes: { redeem: async () => outcomes[outcome] } },
    });
  }
  const { POST } = await import("./route.ts");
  return POST(new Request("https://heidi.invalid/api/pay/redeem", { method: "POST", body: JSON.stringify({ code: "x" }) }));
}

test("an unknown code is an ordinary 200 answer, never a 404 in the visitor's console", async () => {
  const response = await redeem("unknown");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: false, error: "unknown-code" });
});

test("a used code stays 409 and a granted one answers its end date", async () => {
  assert.equal((await redeem("used")).status, 409);
  const ok = await redeem("granted");
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { expiresAt: "2030-01-01T00:00:00.000Z" });
});

test("the form shows the same unknown-code message from the new answer", () => {
  const form = readFileSync(new URL("../../../[locale]/pass/redeem-code.tsx", import.meta.url), "utf8");
  assert.match(form, /response\.ok && body\?\.error === "unknown-code"\) setError\(words\.unknown\)/);
  assert.ok(!form.includes("status === 404"));
});
