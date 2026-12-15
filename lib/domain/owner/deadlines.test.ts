import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { calendar } from "../../kits/deadlines/deadlines.ts";
import { addEntry, entries } from "./costs.ts";
import { addDeadline, deadlineEntries, heidiDuties, loanDuties, markSent, removeDeadline, sentLog, unmarkSent } from "./deadlines.ts";

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  return async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
}

const NOW = new Date("2026-12-20T10:00:00.000Z");

test("a loan entered with its reporting duty becomes a deadline; a pack sent is logged against its due day", async () => {
  const run = await database();
  await addEntry(run, { kind: "loan", lender: "Acme Debt", balance: 25_000_000, on: new Date("2026-09-10T00:00:00Z"), detail: { reportEveryMonths: 1, reportDays: 30 } }, "owner", NOW);
  // Half a duty is refused: how often without how many days.
  assert.equal(await addEntry(run, { kind: "loan", lender: "Other", balance: 1, on: new Date("2026-09-10T00:00:00Z"), detail: { reportEveryMonths: 3 } }, "owner", NOW), null);
  assert.equal(await addEntry(run, { kind: "loan", lender: "Other", balance: 1, on: new Date("2026-09-10T00:00:00Z"), detail: { reportEveryMonths: 2 as 1, reportDays: 10 } }, "owner", NOW), null);
  const duties = loanDuties(await entries(run));
  assert.deepEqual(duties.map((d) => [d.subject, d.title]), [["loan:acme debt", "Acme Debt"]]);

  assert.equal(await markSent(run, duties, { subject: "loan:acme debt", due: "2026-11-29", on: "2026-11-28" }, "owner", "2026-12-20"), false, "not a due day of this loan");
  assert.equal(await markSent(run, duties, { subject: "loan:acme debt", due: "2026-12-30", on: "2026-12-21" }, "owner", "2026-12-20"), false, "not in the future");
  assert.equal(await markSent(run, duties, { subject: "loan:acme debt", due: "2026-11-30", on: "2026-12-02", to: "analyst" }, "owner", "2026-12-20"), true);
  const log = await sentLog(run);
  assert.deepEqual(log, [{ subject: "loan:acme debt", due: "2026-11-30", on: "2026-12-02", to: "analyst" }]);
  const list = calendar(duties, log, "2026-12-20");
  assert.equal(list.find((o) => o.due === "2026-11-30")!.status, "done-late");
  assert.equal(list.find((o) => o.due === "2026-10-30")!.status, "overdue");
  await unmarkSent(run, "loan:acme debt", "2026-11-30");
  assert.deepEqual(await sentLog(run), []);

  // Repaid: the duty ends with the period of the repayment.
  await addEntry(run, { kind: "loan", lender: "Acme Debt", balance: 0, on: new Date("2026-11-15T00:00:00Z"), detail: {} }, "owner", NOW);
  const after = loanDuties(await entries(run));
  assert.deepEqual(calendar(after, [], "2026-12-20").map((o) => o.due), ["2026-10-30", "2026-11-30"]);
});

test("an entered deadline repeats, carries what happens if missed, and goes with its log", async () => {
  const run = await database();
  assert.equal(await addDeadline(run, { title: "", kind: "tax", everyMonths: 3, firstDue: "2027-02-28" }, "owner"), null);
  assert.equal(await addDeadline(run, { title: "VAT", kind: "tax", everyMonths: 3, firstDue: "2027-02-28", source: "not a link" }, "owner"), null);
  assert.equal(await addDeadline(run, { title: "VAT", kind: "nonsense", everyMonths: 3, firstDue: "2027-02-28" }, "owner"), null);
  const id = await addDeadline(run, { title: "VAT return", kind: "tax", everyMonths: 3, firstDue: "2026-11-30", to: "Tax office", missed: "Interest on late payment.", source: "https://example.org/vat" }, "owner");
  assert.ok(id);
  const [entry] = await deadlineEntries(run);
  assert.equal(entry!.firstDue, "2026-11-30");
  const duties = await heidiDuties(run);
  assert.deepEqual(
    calendar(duties, [], "2026-12-20").map((o) => [o.due, o.status, o.missed]),
    [
      ["2026-11-30", "overdue", "Interest on late payment."],
      ["2027-02-28", "later", "Interest on late payment."],
      ["2027-05-30", "later", "Interest on late payment."],
    ],
  );
  assert.equal(await markSent(run, duties, { subject: `entry:${id}`, due: "2026-11-30", on: "2026-11-29" }, "owner", "2026-12-20"), true);
  await removeDeadline(run, id!);
  assert.deepEqual(await sentLog(run), []);
  assert.deepEqual(await deadlineEntries(run), []);
});

test("a foundation report with a project end is a deadline six months on, with the funder's own words and source", async () => {
  const run = await database();
  const { saveFoundationReport, removeFoundationReport } = await import("./foundation.ts");
  const id = await saveFoundationReport(run, { title: "Language for newcomers", until: "2026-08-31", funder: "Ernst Göhner Stiftung" }, "owner");
  const duty = (await heidiDuties(run)).find((d) => d.subject === `grant:${id}`)!;
  assert.deepEqual(duty.rule, { kind: "once", on: "2027-02-28" });
  assert.equal(duty.kind, "grant");
  assert.match(duty.missed!, /6 Monate nach Abschluss/);
  assert.match(duty.source!, /^https:\/\/www\.ernst-goehner-stiftung\.ch\//);
  assert.equal(await markSent(run, await heidiDuties(run), { subject: `grant:${id}`, due: "2027-02-28", on: "2026-12-20" }, "owner", "2026-12-20"), true);
  await removeFoundationReport(run, id);
  assert.deepEqual(await sentLog(run), []);
  assert.equal((await heidiDuties(run)).length, 0);
});
