import { mock, test } from "node:test";
import assert from "node:assert/strict";
import { isOwner, ownerConfigured, isOwnerAddress } from "./gate.ts";

test("with no owner configured the surface is closed to everyone", () => {
  assert.equal(ownerConfigured({}), false);
  assert.equal(isOwner({ actorId: "a", email: "cato@example.org", emailVerified: true }, {}), false);
  assert.equal(isOwner({ actorId: "a" }, { OWNER_ACTOR_IDS: " , ", OWNER_EMAILS: "" }), false);
});

test("an account id opens it, for that account only", () => {
  const env = { OWNER_ACTOR_IDS: "u_1, u_2" };
  assert.equal(ownerConfigured(env), true);
  assert.equal(isOwner({ actorId: "u_2" }, env), true);
  assert.equal(isOwner({ actorId: "u_3" }, env), false);
  assert.equal(isOwner(null, env), false);
  assert.equal(isOwner({ actorId: "" }, env), false);
});

test("an address opens it only when it is confirmed", () => {
  const env = { OWNER_EMAILS: "Owner@Example.org" };
  assert.equal(isOwner({ actorId: "x", email: "owner@example.org", emailVerified: true }, env), true);
  // An account works before its address is confirmed: anybody can type any address.
  assert.equal(isOwner({ actorId: "x", email: "owner@example.org", emailVerified: false }, env), false);
  assert.equal(isOwner({ actorId: "x", email: "owner@example.org" }, env), false);
  assert.equal(isOwner({ actorId: "x", email: "other@example.org", emailVerified: true }, env), false);
});

// The route asks the account's role (`admin/access.ts`), which reads the
// session through `lib/auth` — and that imports `next/headers`, which plain
// Node cannot load. Without a database the session is never read, so this
// passed on the forge (no DATABASE_URL) and failed in GitHub CI (a real
// Postgres) once Actions ran again on 2026-12-14. The session is stubbed, as
// in `preferences/routes.test.ts`, so both environments test the same thing.
test("the route answers a bare 404 to a visitor who is not signed in", async () => {
  mock.module(new URL("../../auth/index.ts", import.meta.url).href, {
    namedExports: { authEnabled: true, getSession: async () => null },
  });
  const { GET } = await import("../../../app/api/owner/numbers/route.ts");
  const res = await GET();
  assert.equal(res.status, 404);
  assert.equal(await res.text(), "", "nothing that says what would have been here");
});

test("the confirmation page is for an owner address only, whatever its case", () => {
  const env = { OWNER_EMAILS: "Owner@Example.org, second@example.org" };
  assert.equal(isOwnerAddress("owner@example.org", env), true);
  assert.equal(isOwnerAddress(" SECOND@example.org ", env), true);
  assert.equal(isOwnerAddress("someone@example.org", env), false);
  assert.equal(isOwnerAddress("", env), false);
  assert.equal(isOwnerAddress(null, env), false);
  assert.equal(isOwnerAddress("owner@example.org", {}), false);
});
