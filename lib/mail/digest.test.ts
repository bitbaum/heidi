import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../db/run.ts";
import { digestWords } from "../i18n/dictionaries/digest.ts";
import { renderDigest } from "./digest-mail.ts";
import { decideDigest, digestHour, isoWeek, type DigestInput } from "./digest-policy.ts";
import { digestRecipients, setDigest } from "./digest-store.ts";

const MONDAY_SIX = new Date("2026-11-30T06:19:00Z");
const admin: DigestInput = { now: MONDAY_SIX, role: "admin", emailVerified: true, deliverable: true, digest: null };

test("it goes out in one hour of the week: Monday, 06:00 to 06:59 UTC", () => {
  assert.equal(new Date("2026-11-30T00:00:00Z").getUTCDay(), 1, "2026-11-30 is a Monday");
  const hours: string[] = [];
  for (let h = 0; h < 14 * 24; h++) {
    const at = new Date(Date.UTC(2026, 10, 23, h, 19));
    if (digestHour(at)) hours.push(at.toISOString());
  }
  assert.deepEqual(hours, ["2026-11-23T06:19:00.000Z", "2026-11-30T06:19:00.000Z"]);
  assert.equal(digestHour(new Date("2026-11-30T06:00:00Z")), true);
  assert.equal(digestHour(new Date("2026-11-30T06:59:59Z")), true);
  assert.equal(digestHour(new Date("2026-11-30T05:59:59Z")), false);
  assert.equal(digestHour(new Date("2026-11-30T07:00:00Z")), false);
  assert.deepEqual(decideDigest(admin), { send: true });
  assert.deepEqual(decideDigest({ ...admin, now: new Date("2026-11-30T07:19:00Z") }), { send: false, why: "not-now" });
  assert.deepEqual(decideDigest({ ...admin, now: new Date("2026-12-01T06:19:00Z") }), { send: false, why: "not-now" }, "Tuesday");
});

test("only an admin who has not turned it off, at a confirmed address mail can reach", () => {
  assert.deepEqual(decideDigest({ ...admin, digest: true }), { send: true });
  assert.deepEqual(decideDigest({ ...admin, digest: false }), { send: false, why: "off" });
  assert.deepEqual(decideDigest({ ...admin, role: "staff" }), { send: false, why: "not-admin" });
  assert.deepEqual(decideDigest({ ...admin, role: null }), { send: false, why: "not-admin" });
  assert.deepEqual(decideDigest({ ...admin, emailVerified: false }), { send: false, why: "unverified" });
  assert.deepEqual(decideDigest({ ...admin, deliverable: false }), { send: false, why: "undeliverable" });
});

test("the week in the idempotency key is the ISO week, the same all Monday hour and across a year's end", () => {
  assert.equal(isoWeek(MONDAY_SIX), "2026-W49");
  assert.equal(isoWeek(new Date("2026-11-30T06:00:00Z")), isoWeek(new Date("2026-11-30T06:59:59Z")));
  assert.notEqual(isoWeek(MONDAY_SIX), isoWeek(new Date("2026-12-07T06:19:00Z")));
  assert.equal(isoWeek(new Date("2027-01-01T12:00:00Z")), "2026-W53", "a Friday that belongs to the old year's last week");
  assert.equal(isoWeek(new Date("2024-12-30T06:00:00Z")), "2025-W01", "a Monday that belongs to the new year's first week");
  assert.equal(isoWeek(new Date("2026-01-05T06:00:00Z")), "2026-W02");
});

describe("the mail", () => {
  const trends = [
    { key: "visitors" as const, now: 412, before: 388 },
    { key: "chatted" as const, now: 37, before: 29 },
    { key: "accounts" as const, now: 6, before: 11 },
    { key: "requests" as const, now: 2, before: 0 },
  ];
  const links = { manageUrl: "https://heidi.example/de/manage", unsubscribeUrl: "https://heidi.example/de/unsubscribe?t=tok.en" };
  const titles = ["Haus Seeblick asked", "Second", "Third", "Fourth", "Fifth", "Sixth is not shown", "Nor the seventh"];

  test("holds what is prepared, the four numbers with the week before, the way in and the way out", () => {
    const mail = renderDigest({ locale: "de", actions: titles.slice(0, 2).map((title) => ({ title })), trends, ...links });
    assert.equal(mail.subject, digestWords("de").subject);
    for (const body of [mail.html, mail.text]) {
      assert.ok(body.includes(digestWords("de").heading));
      assert.ok(body.includes("Haus Seeblick asked") && body.includes("Second"));
      for (const t of trends) assert.ok(body.includes(String(t.now)), `${t.key} is missing`);
      for (const before of ["davor 388", "davor 29", "davor 11", "davor 0"]) assert.ok(body.includes(before), before);
      assert.ok(body.includes(links.manageUrl));
      assert.ok(body.includes("unsubscribe?t=tok.en"));
    }
    assert.equal(mail.html.split(links.manageUrl).length - 1 >= 1, true);
    assert.match(mail.html, /<html[^>]* lang="de"/);
  });

  test("shows five actions at most and says how many more there are", () => {
    const mail = renderDigest({ locale: "en", actions: titles.map((title) => ({ title })), trends, ...links });
    assert.ok(mail.text.includes("Fifth"));
    assert.ok(!mail.text.includes("Sixth is not shown") && !mail.text.includes("Nor the seventh"));
    assert.ok(mail.text.includes(digestWords("en").more(2)));
    assert.equal(mail.subject, "Heidi this week");
    assert.ok(mail.text.includes("before that 388"));
  });

  test("says so in one line when nothing is waiting, and leaves the numbers out when they could not be read", () => {
    const mail = renderDigest({ locale: "en", actions: [], trends: [], ...links });
    assert.ok(mail.text.includes("Nothing is waiting for you."));
    assert.ok(!mail.text.includes("Last 7 days"));
    assert.ok(mail.text.includes(links.manageUrl));
  });

  test("the two catalogues have the same shape", () => {
    const shape = (o: unknown): unknown => (o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o);
    assert.deepEqual(shape(digestWords("en")), shape(digestWords("de")));
  });
});

describe("who is read, and the off switch", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../drizzle/", import.meta.url);

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
    for (const [id, role] of [["boss", "admin"], ["second", "admin"], ["helper", "staff"], ["learner", "customer"]]) {
      await run(`insert into users (id, name, email, email_verified, created_at, updated_at, role) values ($1, $1, $2, true, now(), now(), $3)`, [id, `${id}@example.org`, role]);
    }
    await run(`insert into preferences (actor_id, locale) values ('second', 'fr')`, []);
    await run(`insert into mail_preferences (actor_id, reminders, tz) values ('second', true, 'Europe/Zurich')`, []);
  });
  after(async () => db.close());

  test("only admins are read; no row means on", async () => {
    const found = await digestRecipients(run);
    assert.deepEqual(found.map((p) => [p.userId, p.digest, p.locale]), [["boss", null, null], ["second", null, "fr"]]);
    assert.equal(found[0]!.email, "boss@example.org");
    assert.equal(found[0]!.emailVerified, true);
  });

  test("turning it off is kept, changes nobody else, and leaves the reminders as they were", async () => {
    await setDigest(run, "boss", false);
    await setDigest(run, "second", false);
    await setDigest(run, "second", false);
    const found = await digestRecipients(run);
    assert.deepEqual(found.map((p) => [p.userId, p.digest]), [["boss", false], ["second", false]]);
    for (const p of found) assert.deepEqual(decideDigest({ ...admin, digest: p.digest }), { send: false, why: "off" });
    const rows = await run(`select actor_id, reminders, tz from mail_preferences order by actor_id`, []);
    assert.deepEqual(rows.map((r) => [r.actor_id, r.reminders, r.tz]), [["boss", false, null], ["second", true, "Europe/Zurich"]]);
    await setDigest(run, "second", true);
    assert.equal((await digestRecipients(run))[1]!.digest, true);
  });
});
