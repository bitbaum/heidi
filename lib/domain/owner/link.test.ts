import { test } from "node:test";
import assert from "node:assert/strict";
import { LINK_TTL_MS, linkToken, maskAddress, readLinkToken } from "./link.ts";

const SECRET = "test-secret";
const now = new Date("2026-11-29T19:00:00Z");

test("a genuine link names its account, for an hour", () => {
  const token = linkToken("actor-1", now, SECRET);
  assert.equal(readLinkToken(token, now, SECRET), "actor-1");
  assert.equal(readLinkToken(token, new Date(now.getTime() + LINK_TTL_MS - 1), SECRET), "actor-1");
  assert.equal(readLinkToken(token, new Date(now.getTime() + LINK_TTL_MS + 1), SECRET), null, "expired");
});

test("a link signed with another secret, changed, or cut short is nothing", () => {
  const token = linkToken("actor-1", now, SECRET);
  assert.equal(readLinkToken(token, now, "other-secret"), null);
  const [payload, mac] = token.split(".");
  const other = Buffer.from(JSON.stringify({ a: "actor-2", e: now.getTime() + LINK_TTL_MS })).toString("base64url");
  assert.equal(readLinkToken(`${other}.${mac}`, now, SECRET), null, "another account under the same signature");
  assert.equal(readLinkToken(payload, now, SECRET), null);
  assert.equal(readLinkToken("", now, SECRET), null);
  assert.equal(readLinkToken(token, now, ""), null, "no secret on the server, no owner by link");
});

test("the owner address is shown masked", () => {
  assert.equal(maskAddress("owner@example.org"), "o•••@example.org");
});
