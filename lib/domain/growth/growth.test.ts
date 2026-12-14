import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { fill, problemsOf } from "./compose.ts";
import { campaignOf, tracked } from "./links.ts";
import { CADENCE, gradeOf, nextStep, results, stateOf, type GrowthEvent } from "./pipeline.ts";
import { postProblems } from "./posts.ts";
import { eventsBySubject, record } from "./store.ts";

const NOW = new Date("2026-12-13T09:00:00Z");
const day = (n: number) => new Date(NOW.getTime() + n * 86_400_000).toISOString();
const sent = (n: number, step: number): GrowthEvent => ({ subject: "prospect:a", kind: "sent", at: day(n), data: { step } });

test("a sequence: first now, then on the cadence's days, and never past its end", () => {
  assert.deepEqual(nextStep(stateOf([]), NOW), { kind: "write", step: 0, due: NOW.toISOString() });
  const once = stateOf([sent(0, 0)]);
  assert.equal(once.stage, "contacted");
  assert.deepEqual(nextStep(once, new Date(day(1))), { kind: "wait", step: 1, due: day(CADENCE[1]!) });
  assert.equal(nextStep(once, new Date(day(CADENCE[1]!))).kind, "write");
  const all = stateOf(CADENCE.map((d, i) => sent(d, i)));
  assert.deepEqual(nextStep(all, new Date(day(60))), { kind: "none", why: "done" });
});

test("any answer stops the sequence, and a late 'sent' does not undo it", () => {
  const answered = stateOf([sent(0, 0), { subject: "prospect:a", kind: "replied", at: day(2) }, sent(5, 1)]);
  assert.equal(answered.stage, "replied");
  assert.deepEqual(nextStep(answered, new Date(day(30))), { kind: "none", why: "answered" });
});

test("snoozed waits, closed stops, reopened picks up where it was, and results keep the furthest stage", () => {
  const snoozed = stateOf([sent(0, 0), { subject: "prospect:a", kind: "snoozed", at: day(1), data: { until: day(30) } }]);
  assert.deepEqual(nextStep(snoozed, new Date(day(10))), { kind: "none", why: "snoozed" });
  assert.equal(nextStep(snoozed, new Date(day(31))).kind, "write");
  const closed = stateOf([sent(0, 0), { subject: "prospect:a", kind: "meeting", at: day(3) }, { subject: "prospect:a", kind: "closed", at: day(4), data: { reason: "no budget" } }]);
  assert.equal(closed.stage, "closed");
  assert.equal(closed.closedReason, "no budget");
  assert.equal(closed.furthest, "meeting");
  const reopened = stateOf([sent(0, 0), { subject: "prospect:a", kind: "closed", at: day(4) }, { subject: "prospect:a", kind: "reopened", at: day(5) }]);
  assert.equal(reopened.stage, "contacted");
  const r = results([closed, reopened, stateOf([])]);
  assert.equal(r.prospects, 3);
  assert.equal(r.contacted, 2);
  assert.equal(r.meetings, 1, "a closed file still counts the meeting it had");
  assert.equal(r.rate(r.meetings, r.contacted), "1 of 2 (50%)");
  assert.equal(r.rate(0, 0), "–");
});

test("only signals that tie to the pain warm a prospect, and old ones count half", () => {
  const signal = (seen: string, tiesToPain: boolean) => ({ kind: "job-ad" as const, text: "", url: "https://example.org", seen, tiesToPain });
  assert.equal(gradeOf({ signals: [signal("2026-12-01", false), signal("2026-12-01", false)] }, NOW), "cold");
  assert.equal(gradeOf({ signals: [signal("2026-12-01", true)] }, NOW), "warm");
  assert.equal(gradeOf({ signals: [signal("2026-12-01", true), signal("2026-11-01", true)] }, NOW), "hot");
  assert.equal(gradeOf({ signals: [signal("2025-01-01", true), signal("2025-01-01", true)] }, NOW), "warm");
});

test("a draft is short, plain, has one link and no slot left open", () => {
  const ok = { subject: "Mundart im Pflegealltag", body: "Guten Tag\n\nEin Satz. https://example.org/a\n\nGrüsse" };
  assert.deepEqual(problemsOf(ok), []);
  assert.deepEqual(problemsOf({ ...ok, subject: "Hallo" }), ["subject-length"]);
  assert.ok(problemsOf({ ...ok, body: ok.body + " https://example.org/b" }).includes("too-many-links"));
  assert.ok(problemsOf({ ...ok, body: "Guten Tag {name}" }).includes("unfilled-slot"));
  assert.ok(problemsOf({ ...ok, body: ok.body + "<img src=x>" }).includes("markup"));
  assert.ok(problemsOf({ ...ok, body: `${"Wort ".repeat(200)} https://example.org` }).includes("too-long"));
  assert.deepEqual(problemsOf({ subject: "", body: "" }), ["empty"]);
  assert.equal(fill("{a} and {b}", { a: "x" }), "x and {b}");
});

test("tracked links carry the four campaign keys, and reading them back keeps only slugs", () => {
  const url = tracked("https://heidi.example/de/organisations/care", { source: "LinkedIn", medium: "social", campaign: "Care Scenes!", content: "pain" });
  assert.equal(new URL(url).searchParams.get("utm_campaign"), "care-scenes");
  assert.equal(campaignOf(new URL(url).search), "linkedin/social/care-scenes/pain");
  assert.equal(campaignOf("?utm_source=<script>&utm_campaign=x"), "script//x");
  assert.equal(campaignOf("?ref=abc"), null);
});

test("a post fits its channel, carries its link, and X counts a link as 23 characters", () => {
  const link = "https://heidi.example/" + "a".repeat(200);
  assert.deepEqual(postProblems({ channel: "x", link, body: `Short. ${link}` }), []);
  assert.deepEqual(postProblems({ channel: "x", link, body: "x".repeat(300) }), ["too-long", "no-link"]);
});

test("the log keeps what happened, refuses what is not an event, and folds by subject", async () => {
  const db = new PGlite();
  const dir = new URL("../../../drizzle/", import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(new URL(file, dir), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await db.exec(statement);
  }
  const run: Run = async (text, params) => (await db.query(text, [...params])).rows as Record<string, unknown>[];
  await record(run, { subject: "prospect:puk", kind: "address", at: day(0), data: { email: "a@b.ch", junk: { x: 1 } as unknown as string } }, "actor-1");
  await record(run, { ...sent(1, 0), subject: "prospect:puk" }, "actor-1");
  await assert.rejects(record(run, { subject: "people:x", kind: "sent", at: day(0) }, null));
  await assert.rejects(record(run, { subject: "prospect:x", kind: "deleted" as never, at: day(0) }, null));
  const log = await eventsBySubject(run);
  const state = stateOf(log.get("prospect:puk")!);
  assert.equal(state.email, "a@b.ch");
  assert.equal(state.stage, "contacted");
  assert.deepEqual(log.get("prospect:puk")![0]!.data, { email: "a@b.ch" }, "a nested value is dropped, not stored");
  await db.close();
});
