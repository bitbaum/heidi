import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { isPreviewFetch, listInvestorLinks, makeInvestorLink, openInvestorLink, revokeInvestorLink } from "./investor-links.ts";

const NOW = new Date("2026-12-23T12:00:00.000Z");
const after = (days: number) => new Date(NOW.getTime() + days * 86_400_000);

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  return async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
}

test("a link: made for a person, opened and counted, ended by its date or by the owner", async () => {
  const run = await database();
  assert.equal(await makeInvestorLink(run, { label: "  ", interest: "both", days: 30 }, "owner", NOW), null, "a name is needed");
  assert.equal(await makeInvestorLink(run, { label: "Max", interest: "steal", days: 30 }, "owner", NOW), null);
  assert.equal(await makeInvestorLink(run, { label: "Max", interest: "both", days: 7 }, "owner", NOW), null, "a duration the form does not offer");

  const made = (await makeInvestorLink(run, { label: " Max   Muster ", interest: "both", days: 30 }, "owner", NOW))!;
  assert.match(made.token, /^[A-Za-z0-9_-]{22}$/);
  const opened = await openInvestorLink(run, made.token, true, NOW);
  assert.equal(opened?.label, "Max Muster");
  assert.equal(opened?.interest, "both");
  await openInvestorLink(run, made.token, false, NOW);
  const [row] = await listInvestorLinks(run);
  assert.equal(row!.opens, 1, "a preview, or the owner, is not a reader");
  assert.equal(row!.token, made.token, "the owner can copy the link again");
  assert.equal(await openInvestorLink(run, made.token, true, after(31)), null, "expired");
  assert.equal(await openInvestorLink(run, "' or 1=1 --", true, NOW), null);

  await revokeInvestorLink(run, made.id, NOW);
  assert.equal(await openInvestorLink(run, made.token, true, NOW), null, "revoked");
  const forever = (await makeInvestorLink(run, { label: "Bank", interest: "invest", days: null }, "owner", NOW))!;
  assert.ok(await openInvestorLink(run, forever.token, false, after(4000)));
});

test("an app building a preview is not a reader; a phone and a laptop are", () => {
  for (const ua of ["WhatsApp/2.24.1 A", "TelegramBot (like TwitterBot)", "facebookexternalhit/1.1 Facebot Twitterbot/1.0", "Slackbot-LinkExpanding 1.0", null]) assert.equal(isPreviewFetch(ua), true, String(ua));
  for (const ua of ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/142.0 Safari/537.36"]) assert.equal(isPreviewFetch(ua), false, ua);
});
