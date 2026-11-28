import { test } from "node:test";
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

test("the route answers 404 to everybody while no owner is configured", async () => {
  const saved = { ids: process.env.OWNER_ACTOR_IDS, emails: process.env.OWNER_EMAILS };
  delete process.env.OWNER_ACTOR_IDS;
  delete process.env.OWNER_EMAILS;
  try {
    const { GET } = await import("../../../app/api/owner/numbers/route.ts");
    const res = await GET();
    assert.equal(res.status, 404);
    assert.equal(await res.text(), "", "nothing that says what would have been here");
  } finally {
    if (saved.ids !== undefined) process.env.OWNER_ACTOR_IDS = saved.ids;
    if (saved.emails !== undefined) process.env.OWNER_EMAILS = saved.emails;
  }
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
