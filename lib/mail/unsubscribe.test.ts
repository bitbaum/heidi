import { test } from "node:test";
import assert from "node:assert/strict";
import { signUnsubscribe } from "@bitbaum/mail-kit";
import { DIGEST_LIST, REMINDER_LIST, actorOfToken, oneClickUrl, subjectOfToken, unsubscribeToken } from "./unsubscribe.ts";

process.env.BETTER_AUTH_SECRET = "test-secret-test-secret-test-secret-0000";

test("a token names the person and works with no sign-in", () => {
  assert.equal(actorOfToken(unsubscribeToken("actor-1")), "actor-1");
});

test("a damaged, foreign or other-list token names nobody", () => {
  const good = unsubscribeToken("actor-1");
  assert.equal(actorOfToken(`${good}x`), null);
  assert.equal(actorOfToken(null), null);
  assert.equal(actorOfToken("garbage"), null);
  // Signed with the same label but for a different list: not a reminder unsubscribe.
  assert.equal(actorOfToken(signUnsubscribe(`${process.env.BETTER_AUTH_SECRET}:mail-unsubscribe`, { user: "actor-1", list: "digest" })), null);
  // Signed with the bare session secret: cannot be replayed from elsewhere.
  assert.equal(actorOfToken(signUnsubscribe(process.env.BETTER_AUTH_SECRET!, { user: "actor-1", list: "reminders" })), null);
});

test("the one-click URL is https and carries the token", () => {
  assert.match(oneClickUrl("a.b"), /^https:\/\/.+\/api\/mail\/unsubscribe\?t=a\.b$/);
});

test("a digest token stops the digest and not the reminders, and the other way round", () => {
  const digest = unsubscribeToken("admin-1", DIGEST_LIST);
  const reminder = unsubscribeToken("admin-1");
  assert.notEqual(digest, reminder);
  assert.deepEqual(subjectOfToken(digest), { user: "admin-1", list: DIGEST_LIST });
  assert.deepEqual(subjectOfToken(reminder), { user: "admin-1", list: REMINDER_LIST });
  // What the reminder switch reads: a digest token is nobody's.
  assert.equal(actorOfToken(digest), null);
  assert.equal(actorOfToken(reminder), "admin-1");
});

test("a token for a list this product does not send, or a forged one, names nobody", () => {
  const label = `${process.env.BETTER_AUTH_SECRET}:mail-unsubscribe`;
  assert.equal(subjectOfToken(signUnsubscribe(label, { user: "admin-1", list: "newsletter" })), null);
  assert.equal(subjectOfToken(signUnsubscribe(process.env.BETTER_AUTH_SECRET!, { user: "admin-1", list: DIGEST_LIST })), null);
  assert.equal(subjectOfToken(`${unsubscribeToken("admin-1", DIGEST_LIST)}x`), null);
  assert.equal(subjectOfToken(""), null);
  assert.equal(subjectOfToken(null), null);
});
