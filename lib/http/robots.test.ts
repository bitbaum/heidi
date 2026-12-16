import { test } from "node:test";
import assert from "node:assert/strict";
import robots, { disallowed } from "../../app/robots.ts";

test("crawlers stay out of the API and of personal and operator pages, in every language", () => {
  const rules = robots().rules as { disallow: string[]; allow: string };
  assert.equal(rules.allow, "/");
  assert.ok(rules.disallow.includes("/api/"));
  for (const page of ["/de/owner", "/ru/manage", "/en/account", "/gsw/settings"]) assert.ok(disallowed().includes(page), page);
  assert.ok(!disallowed().some((p) => p === "/de" || p === "/"), "the site itself stays open");
});
