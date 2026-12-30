import { test } from "node:test";
import assert from "node:assert/strict";
import { createGlossCache } from "./gloss-cache.ts";
import type { Glossary } from "./meaning.ts";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

test("course switches keep same-language glosses separate even when requests finish out of order", async () => {
  const waiting = new Map<string, (value: Glossary | null) => void>();
  const cache = createGlossCache((course) => new Promise((resolve) => { waiting.set(course, resolve); }));
  cache.ensure("fr-ch", "ru");
  cache.ensure("gsw-zh", "ru");
  waiting.get("gsw-zh")!({ hello: "привет" });
  await tick();
  assert.equal(cache.get("gsw-zh", "ru")?.hello, "привет");
  assert.equal(cache.get("fr-ch", "ru"), null);
  assert.equal(cache.pending("fr-ch", "ru"), true);
  waiting.get("fr-ch")!({ hello: "здравствуйте" });
  await tick();
  assert.equal(cache.get("fr-ch", "ru")?.hello, "здравствуйте");
  assert.equal(cache.get("gsw-zh", "ru")?.hello, "привет");
});

test("a missing glossary does not poison the same language in another course", async () => {
  const cache = createGlossCache(async (course) => course === "fr-ch" ? null : { hello: "привет" });
  cache.ensure("fr-ch", "ru");
  await tick();
  assert.equal(cache.pending("fr-ch", "ru"), false);
  assert.equal(cache.pending("gsw-zh", "ru"), true);
  cache.ensure("gsw-zh", "ru");
  await tick();
  assert.equal(cache.get("gsw-zh", "ru")?.hello, "привет");
});

test("a failed glossary can be retried on a later visit", async () => {
  let attempts = 0;
  const cache = createGlossCache(async () => ++attempts === 1 ? null : { hello: "привет" });
  cache.ensure("fr-ch", "ru");
  await tick();
  assert.equal(cache.pending("fr-ch", "ru"), false);
  let notified = false;
  cache.subscribe(() => { notified = true; });
  cache.ensure("fr-ch", "ru");
  assert.equal(notified, true);
  assert.equal(cache.pending("fr-ch", "ru"), true);
  await tick();
  assert.equal(cache.get("fr-ch", "ru")?.hello, "привет");
});
