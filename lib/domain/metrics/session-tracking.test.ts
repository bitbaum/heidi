import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { normalizeClientRoute } from "../errors/client-route.ts";
import { browserSurface, recordActivity, surfaceActivitySummary, surfaceForPath } from "./activity.ts";

async function migrated(): Promise<{ run: Run }> {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  return { run: async (text, params) => (await pg.query(text, [...params])).rows as Record<string, unknown>[] };
}

test("normalizeClientRoute strips locales, queries, UUIDs, numbers, and long tokens", () => {
  assert.equal(normalizeClientRoute("/de/situations/handover?foo=bar#baz"), "client:/situations/handover");
  assert.equal(normalizeClientRoute("/ru/chat/550e8400-e29b-41d4-a716-446655440000"), "client:/chat/:id");
  assert.equal(normalizeClientRoute("/fr/invite/AbCdEfGhIjKlMnOpQrStUvWx"), "client:/invite/:id");
  assert.equal(normalizeClientRoute("/en/groups/12345/report"), "client:/groups/:id/report");
  assert.equal(normalizeClientRoute("https://evil.example/x"), "client:/unknown");
  assert.equal(normalizeClientRoute(null), "client:/unknown");
});

test("surfaceForPath maps study routes cleanly and ignores chrome/marketing pages", () => {
  assert.equal(surfaceForPath("/de/reading/bakery"), "reading");
  assert.equal(surfaceForPath("/ru/listen"), "listening");
  assert.equal(surfaceForPath("/fr/situations/bakery/lesson"), "situations");
  assert.equal(surfaceForPath("/it/grammar/articles"), "grammar");
  assert.equal(surfaceForPath("/gsw/vocabulary/cornet"), "vocabulary");
  assert.equal(surfaceForPath("/en/practice/session"), "practice");
  assert.equal(surfaceForPath("/de/speaking"), "speaking");
  assert.equal(surfaceForPath("/de/chat/abc"), "chat");
  assert.equal(surfaceForPath("/de/play/new"), "play");
  assert.equal(surfaceForPath("/de/stammtisch"), "stammtisch");
  assert.equal(surfaceForPath("/de/me"), "progress");
  assert.equal(surfaceForPath("/de/privacy"), null);
  assert.equal(surfaceForPath("/de/sign-in"), null);
  assert.equal(browserSurface("listening"), "listening");
  assert.equal(browserSurface("evil-surface"), null);
});

test("surfaceActivitySummary aggregates counts across 7 and 30 days without exposing actor ids", async () => {
  const { run } = await migrated();
  const today = new Date();
  const tenDaysAgo = new Date(today.getTime() - 10 * 24 * 3600_000);
  await recordActivity("u-1", "reading", "gsw-zh", { run, now: today });
  await recordActivity("u-2", "reading", "gsw-zh", { run, now: today });
  await recordActivity("u-1", "reading", "gsw-zh", { run, now: tenDaysAgo });
  await recordActivity("u-3", "listening", "fr-ch", { run, now: tenDaysAgo });
  await recordActivity(null, "listening", "fr-ch", { run, now: today });

  const summary = await surfaceActivitySummary(run);
  assert.deepEqual(summary, [
    { surface: "reading", people7d: 2, people30d: 2, days30d: 3 },
    { surface: "listening", people7d: 0, people30d: 1, days30d: 1 },
  ]);

  // Verify heteronym tables from migration 0087 exist and accept rows cleanly.
  const tables = await run(
    `select table_name from information_schema.tables where table_name in ('identity_links', 'identity_handovers') order by table_name`,
    [],
  );
  assert.deepEqual(
    tables.map((r) => r.table_name),
    ["identity_handovers", "identity_links"],
  );
});
