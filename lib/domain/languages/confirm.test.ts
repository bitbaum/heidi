import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { LINK_TTL_MS, RESEND_AFTER_MS, confirmInterest, hashToken, keepInterest, mailFailed, newToken, type Interest } from "./interest.ts";
import { renderInterestMail } from "../../mail/interest-mail.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { PLANNED_LANGUAGES } from "../../config/languages.ts";

/**
 * Double opt-in for a language wish, over a database built the way the live
 * one was: every migration up to the one before, rows written the way the
 * code of that day wrote them, then the new migration.
 */
const DIR = new URL("../../../drizzle/", import.meta.url);
const FILES = readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
const MIGRATION = "0019_interest_confirmation.sql";
const NOW = new Date("2026-11-25T12:00:00.000Z");
const later = (ms: number) => new Date(NOW.getTime() + ms);
const wish = (email: string, over: Partial<Interest> = {}): Interest => ({ email, language: "gsw", region: null, locale: "de", ...over });

async function apply(db: PGlite, file: string): Promise<void> {
  for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
    if (statement.trim()) await db.exec(statement);
  }
}

describe("double opt-in", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const row = async (email: string) =>
    (await db.query<{ confirmed_at: Date | null; confirm_token: string | null; confirm_sent_at: Date | null; region: string | null }>(
      `select confirmed_at, confirm_token, confirm_sent_at, region from language_interest where email = $1`, [email])).rows[0];

  before(async () => {
    db = new PGlite();
    const at = FILES.indexOf(MIGRATION);
    assert.ok(at > 0, "the confirmation migration is missing");
    for (const file of FILES.slice(0, at)) await apply(db, file);
    // A wish as it was written the day before.
    await db.exec(`insert into language_interest (email, language, region, locale) values ('before@example.org', 'fr', 'Waadt', 'de')`);
    for (const file of FILES.slice(at)) await apply(db, file);
  });
  after(async () => db.close());

  test("the migration only adds nullable columns and an index: old rows survive, unconfirmed and unmailed", async () => {
    const sql = readFileSync(new URL(MIGRATION, DIR), "utf8");
    assert.doesNotMatch(sql, /\b(DROP|DELETE|UPDATE|TRUNCATE|NOT NULL)\b/i);
    assert.deepEqual(await row("before@example.org"), { confirmed_at: null, confirm_token: null, confirm_sent_at: null, region: "Waadt" });
    // The statement the previous release runs during the deploy still works.
    await db.exec(`insert into language_interest (email, language, region, locale) values ('during@example.org', 'it', null, 'en')
                   on conflict (email, language) do update set locale = excluded.locale`);
    assert.equal((await row("during@example.org"))?.confirmed_at, null);
  });

  test("a new wish is kept unconfirmed with the token's hash, never the token", async () => {
    const link = newToken();
    assert.equal(await keepInterest(run, wish("anna@example.org", { region: "Genf" }), link.hash, NOW), "send");
    const kept = await row("anna@example.org");
    assert.equal(kept?.confirmed_at, null);
    assert.equal(kept?.confirm_token, link.hash);
    assert.notEqual(kept?.confirm_token, link.token);
    assert.equal(hashToken(link.token), link.hash);
  });

  test("the same address is not mailed again within a day, whoever types it; after a day it is", async () => {
    const second = newToken();
    assert.equal(await keepInterest(run, wish("anna@example.org"), second.hash, later(60_000)), "waiting");
    assert.notEqual((await row("anna@example.org"))?.confirm_token, second.hash, "the outstanding link still works");
    assert.equal((await row("anna@example.org"))?.region, "Genf", "a blank region does not erase one");
    const third = newToken();
    assert.equal(await keepInterest(run, wish("anna@example.org"), third.hash, later(RESEND_AFTER_MS + 60_000)), "send");
    assert.equal((await row("anna@example.org"))?.confirm_token, third.hash);
  });

  test("opening the link confirms, once; the token is used up", async () => {
    const link = newToken();
    await keepInterest(run, wish("bert@example.org", { locale: "fr" }), link.hash, NOW);
    assert.deepEqual(await confirmInterest(run, link.token, later(3_600_000)), { language: "gsw", locale: "fr" });
    const confirmed = await row("bert@example.org");
    assert.ok(confirmed?.confirmed_at);
    assert.equal(confirmed?.confirm_token, null);
    assert.equal(await confirmInterest(run, link.token, later(3_700_000)), null, "a second visit confirms nothing");
    // Signing up again for a language already confirmed sends nothing.
    assert.equal(await keepInterest(run, wish("bert@example.org"), newToken().hash, later(RESEND_AFTER_MS * 3)), "confirmed");
  });

  test("a made-up, malformed or week-old token confirms nothing", async () => {
    const link = newToken();
    await keepInterest(run, wish("carl@example.org"), link.hash, NOW);
    for (const bad of ["", "x", "a".repeat(200), "'; drop table language_interest; --", newToken().token, link.hash]) {
      assert.equal(await confirmInterest(run, bad, NOW), null, bad.slice(0, 20));
    }
    assert.equal(await confirmInterest(run, link.token, later(LINK_TTL_MS + 1_000)), null, "older than a week");
    assert.equal((await row("carl@example.org"))?.confirmed_at, null);
    assert.ok(await confirmInterest(run, link.token, later(LINK_TTL_MS - 1_000)), "inside the week it works");
  });

  test("a mail that could not be sent does not make the person wait a day for nothing", async () => {
    const link = newToken();
    assert.equal(await keepInterest(run, wish("dora@example.org"), link.hash, NOW), "send");
    await mailFailed(run, link.hash);
    assert.equal(await keepInterest(run, wish("dora@example.org"), newToken().hash, later(60_000)), "send");
  });

  test("without mail the wish is kept as typed, unconfirmed, with no token", async () => {
    assert.equal(await keepInterest(run, wish("emil@example.org"), null, NOW), "kept");
    assert.deepEqual(await row("emil@example.org"), { confirmed_at: null, confirm_token: null, confirm_sent_at: null, region: null });
  });
});

describe("the confirmation mail", () => {
  test("every interface language has it, with the language's name, the link, and no leftover placeholder", () => {
    for (const locale of LOCALES) {
      for (const language of PLANNED_LANGUAGES) {
        const mail = renderInterestMail({ locale, language: language.id, confirmUrl: "https://heidi.test/api/languages/confirm?t=abc" });
        const name = getDictionary(locale).languages.items[language.id].name;
        assert.ok(mail.subject.includes(name), `${locale}/${language.id}: subject`);
        assert.ok(mail.text.includes("https://heidi.test/api/languages/confirm?t=abc"));
        assert.ok(mail.html.includes("/api/languages/confirm?t=abc"));
        for (const part of [mail.subject, mail.text, mail.html]) assert.doesNotMatch(part, /\{(site|language)\}/, `${locale}: an unfilled placeholder`);
      }
    }
  });

  test("it says what happens if it was not them, and has nothing to unsubscribe from", () => {
    const mail = renderInterestMail({ locale: "en", language: PLANNED_LANGUAGES[0]!.id, confirmUrl: "https://heidi.test/c" });
    assert.match(mail.text, /do nothing/);
    assert.doesNotMatch(mail.html, /unsubscribe/i);
  });
});
