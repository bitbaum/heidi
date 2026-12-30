import { test } from "node:test";
import assert from "node:assert/strict";
import { heidiSignInMethods } from "./methods.ts";

test("Heidi excludes GitHub while keeping its core sign-in methods", () => {
  const methods = heidiSignInMethods({ NODE_ENV: "production", GITHUB_CLIENT_ID: "a", GITHUB_CLIENT_SECRET: "b" }, true);
  assert.deepEqual(methods.hiddenProviders, ["github"]);
  assert.equal(methods.github, false);
  assert.equal(methods.password, true);
  assert.equal(methods.passkey, true);
  assert.equal(methods.magicLink, true);
});
