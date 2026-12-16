import { test } from "node:test";
import assert from "node:assert/strict";
import { bearerMatches } from "./bearer.ts";
import { authorised } from "../domain/cron/authorised.ts";

test("only the exact bearer matches", () => {
  assert.equal(bearerMatches("Bearer s3cret", "s3cret"), true);
  assert.equal(bearerMatches("Bearer s3cret", " s3cret "), true, "the variable is trimmed, as before");
  assert.equal(bearerMatches("Bearer s3cre", "s3cret"), false);
  assert.equal(bearerMatches("Bearer s3cretX", "s3cret"), false);
  assert.equal(bearerMatches("s3cret", "s3cret"), false);
  assert.equal(bearerMatches("Basic s3cret", "s3cret"), false);
  assert.equal(bearerMatches(null, "s3cret"), false);
});

test("an unset secret opens nothing", () => {
  assert.equal(bearerMatches("Bearer ", ""), false);
  assert.equal(bearerMatches("Bearer undefined", undefined), false);
  assert.equal(bearerMatches("Bearer ", "   "), false);
});

test("cron routes keep their rule", () => {
  const req = (auth?: string) => new Request("http://x/api/cron/y", { headers: auth ? { authorization: auth } : {} });
  assert.equal(authorised(req("Bearer c"), "c"), true);
  assert.equal(authorised(req("Bearer d"), "c"), false);
  assert.equal(authorised(req(), "c"), false);
  assert.equal(authorised(req("Bearer "), undefined), false);
});
