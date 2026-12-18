import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { prepared } from "../admin/actions.ts";
import { operatorWords } from "../../i18n/dictionaries/operator.ts";
import { replyDraft } from "./drafts.ts";
import { heidiProviders } from "./provide.ts";
import { weekTrends } from "./trends.ts";
import { recentOrgRequests, recordReply } from "../orgs/request.ts";
import { PROSPECTS } from "../../config/growth.ts";
import { record } from "../growth/store.ts";

test("the reply is in the language the request came in, names them, and promises no price", () => {
  const base = { name: "Anna Muster", organisation: "Haus Seeblick", people: "40", email: "anna@example.org" };
  const de = replyDraft({ ...base, locale: "de" }, "Cato");
  const en = replyDraft({ ...base, locale: "en" }, "Cato");
  assert.match(de.body, /^Guten Tag Anna Muster/);
  assert.match(en.body, /^Dear Anna Muster/);
  for (const d of [de, en]) {
    assert.equal(d.to, "anna@example.org");
    assert.match(d.subject!, /Haus Seeblick/);
    assert.match(d.body, /40/);
    assert.match(d.body, /Cato$/);
    assert.doesNotMatch(d.body, /CHF|Fr\.|€|\bfree\b|kostenlos|gratis/i, "a price or a promise nobody made");
  }
});

test("both catalogues have the same shape", () => {
  const shape = (o: unknown): unknown => (o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o);
  assert.deepEqual(shape(operatorWords("en")), shape(operatorWords("de")));
});

describe("what Heidi prepares", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const w = operatorWords("en");
  const providers = () => heidiProviders({ run, words: w, from: "Cato", invitation: "Please check a few lines: https://example.org", mailWorks: true });

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
    await run(`insert into users (id, name, email, email_verified, created_at, updated_at, role) values ('boss','Boss','boss@example.org',true,now(),now(),'admin')`, []);
    await run(`insert into org_requests (sector, locale, name, organisation, email, people) values ('care','de','Anna Muster','Haus Seeblick','anna@example.org','40')`, []);
  });
  after(async () => db.close());

  test("an open request leads, with its reply written; every action has something to press", async () => {
    const actions = await prepared(providers());
    assert.equal(actions[0]!.area, "customers");
    assert.match(actions[0]!.title, /Haus Seeblick/);
    assert.match(actions[0]!.draft!.body, /Guten Tag Anna Muster/);
    assert.match(actions[0]!.act.href, /^inbox#r-/);
    for (const a of actions) assert.ok(a.act.label && a.act.href, a.id);
    // A fresh product: nobody has checked the lines, the test never ran, one admin only.
    assert.deepEqual(actions.filter((a) => !a.id.startsWith("growth:")).map((a) => a.id.replace(/:[0-9a-f-]{36}$/, "")).sort(), ["people:alone", "quality:no-readers", "quality:no-test", "request"]);
    // Nobody written to yet: every prospect's first message is due, with its draft, and one post.
    const growth = actions.filter((a) => a.id.startsWith("growth:") && !a.id.startsWith("growth:post:"));
    assert.deepEqual(growth.map((a) => a.id).sort(), PROSPECTS.map((p) => `growth:${p.id}:0`).sort());
    for (const a of growth) assert.equal(a.draft?.kind, "mail");
    assert.equal(actions.filter((a) => a.id.startsWith("growth:post:")).length, 1);
    assert.match(actions.find((a) => a.id === "quality:no-readers")!.draft!.body, /example\.org/);
  });

  test("answering closes it: the action is gone and the reply is kept", async () => {
    const [request] = await recentOrgRequests(run);
    await recordReply(run, request!.id, "Guten Tag", new Date());
    assert.ok(!(await prepared(providers())).some((a) => a.area === "customers"));
    const [after] = await recentOrgRequests(run);
    assert.equal(after!.replyText, "Guten Tag");
    assert.ok(after!.handledAt);
  });

  test("a message sent leaves the Overview until the next one is due; a post marked posted gives way to the next", async () => {
    const first = PROSPECTS[0]!;
    const was = await prepared(providers());
    const post = was.find((a) => a.id.startsWith("growth:post:"))!;
    await record(run, { subject: `prospect:${first.id}`, kind: "sent", at: new Date().toISOString(), data: { step: 0 } }, "boss");
    await record(run, { subject: post.id.replace("growth:post:", "post:"), kind: "posted", at: new Date().toISOString() }, "boss");
    const now = await prepared(providers());
    assert.ok(!now.some((a) => a.id.startsWith(`growth:${first.id}:`)));
    assert.ok(!now.some((a) => a.id === post.id));
    assert.equal(now.filter((a) => a.id.startsWith("growth:post:")).length, 1);
  });

  test("mail that does not work is said, urgently", async () => {
    const actions = await prepared(heidiProviders({ run, words: w, from: "Cato", invitation: null, mailWorks: false }));
    assert.equal(actions[0]!.id, "health:mail");
  });

  test("a funnel step that broke and a failing first model reach admins, and only admins", async () => {
    // Today and 9 days ago: the last 7 days against the 7 before.
    const day = (ago: number) => new Date(Date.now() - ago * 86_400_000).toISOString().slice(0, 10);
    for (const [ago, start, finish] of [[0, 100, 10], [9, 100, 60]] as const) {
      await run(`insert into funnel_counts (day, step, audience, count) values ($1, 'warmup_start', 'guest', $2), ($1, 'warmup_finish', 'guest', $3)`, [day(ago), start, finish]);
    }
    await run(`insert into ai_model_days (day, feature, tier, model, calls, served_first, fell_back) values ($1, 'chat', 'free', 'm1', 100, 40, 60), ($2, 'chat', 'free', 'm1', 100, 95, 5)`, [day(0), day(9)]);

    const admin = await prepared(heidiProviders({ run, words: w, from: "Cato", invitation: null, mailWorks: true, admin: true, locale: "en" }));
    const drop = admin.find((a) => a.id === "growth:funnel-drop:warmup_finish");
    assert.ok(drop, "the funnel drop is raised");
    assert.match(drop.title, /10 per 100 .* 60 in the 7 days before/);
    assert.equal(drop.act.href, "money/funnel");
    const rise = admin.find((a) => a.id === "quality:fallback-rise");
    assert.ok(rise, "the fallback rise is raised");
    assert.equal(rise.urgency, "now");
    assert.match(rise.title, /60%.*5%/);

    const editor = await prepared(providers());
    assert.ok(!editor.some((a) => a.id.startsWith("growth:funnel-drop") || a.id === "quality:fallback-rise"));
    await run(`delete from funnel_counts`, []);
    await run(`delete from ai_model_days`, []);
  });

  test("the four numbers compare the last seven days with the seven before", async () => {
    const now = new Date();
    await run(`insert into users (id, name, email, email_verified, created_at, updated_at) values ('old','o','o@example.org',true, now() - interval '10 days', now())`, []);
    const trends = await weekTrends(run, now);
    assert.deepEqual(trends.map((t) => t.key), ["visitors", "chatted", "accounts", "requests"]);
    const accounts = trends.find((t) => t.key === "accounts")!;
    assert.deepEqual([accounts.now, accounts.before], [1, 1]);
    assert.equal(trends.find((t) => t.key === "requests")!.now, 1);
  });
});
