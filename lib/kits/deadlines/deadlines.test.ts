import { test } from "node:test";
import assert from "node:assert/strict";
import { addMonths, calendar, dueDays, isDueDayOf, loanDuty, needsAction, type Duty } from "./deadlines.ts";

test("a monthly lender report is due a set number of days after each month's last day", () => {
  const duty = loanDuty({ id: "acme", lender: "Acme Debt", everyMonths: 1, days: 30, since: "2026-10-15" });
  assert.deepEqual(
    dueDays(duty.rule, "2026-01-01", "2027-01-31").map((d) => [d.periodEnd, d.due]),
    [
      ["2026-10-31", "2026-11-30"],
      ["2026-11-30", "2026-12-30"],
      ["2026-12-31", "2027-01-30"],
    ],
  );
});

test("a quarterly report follows calendar quarters; a yearly one the year", () => {
  const q = loanDuty({ id: "q", lender: "Q", everyMonths: 3, days: 45, since: "2026-02-01" });
  assert.deepEqual(dueDays(q.rule, "2026-01-01", "2026-12-31").map((d) => d.periodEnd), ["2026-03-31", "2026-06-30", "2026-09-30"]);
  const y = loanDuty({ id: "y", lender: "Y", everyMonths: 12, days: 120, since: "2026-02-01" });
  assert.deepEqual(dueDays(y.rule, "2026-01-01", "2027-12-31").map((d) => d.due), ["2027-04-30"]);
});

test("every N months keeps the day of the month, falling back to a short month's last day", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2026-01-31", 2), "2026-03-31");
  const rule = { kind: "every", first: "2026-01-31", everyMonths: 1 } as const;
  assert.deepEqual(dueDays(rule, "2026-01-01", "2026-04-30").map((d) => d.due), ["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30"]);
  assert.deepEqual(dueDays({ ...rule, until: "2026-02-28" }, "2026-01-01", "2026-12-31").length, 2);
});

test("the calendar matches the log: on time, late, overdue, soon, later", () => {
  const duties: Duty[] = [
    loanDuty({ id: "acme", lender: "Acme", everyMonths: 1, days: 30, since: "2026-09-01" }),
    { subject: "entry:vat", title: "VAT return", kind: "tax", rule: { kind: "once", on: "2027-03-01" }, missed: "A late fee, per the authority's letter." },
  ];
  const list = calendar(
    duties,
    [
      { subject: "loan:acme", due: "2026-10-30", on: "2026-10-28" },
      { subject: "loan:acme", due: "2026-11-30", on: "2026-12-02", to: "analyst@acme.example" },
    ],
    "2026-12-20",
  );
  const by = Object.fromEntries(list.map((o) => [`${o.subject}|${o.due}`, o]));
  assert.equal(by["loan:acme|2026-10-30"]!.status, "done");
  assert.equal(by["loan:acme|2026-11-30"]!.status, "done-late");
  assert.equal(by["loan:acme|2026-12-30"]!.status, "soon");
  assert.equal(by["loan:acme|2026-12-30"]!.daysLeft, 10);
  assert.equal(by["loan:acme|2027-01-30"]!.status, "later");
  assert.equal(by["entry:vat|2027-03-01"]!.missed, "A late fee, per the authority's letter.");
  // Without the October entry it is overdue, and it heads what needs action.
  const bare = calendar(duties, [], "2026-12-20");
  assert.deepEqual(needsAction(bare).map((o) => `${o.due}:${o.status}`), ["2026-10-30:overdue", "2026-11-30:overdue", "2026-12-30:soon"]);
});

test("only a duty's own due day can be marked done", () => {
  const duty = loanDuty({ id: "acme", lender: "Acme", everyMonths: 1, days: 30, since: "2026-09-01" });
  assert.equal(isDueDayOf(duty, "2026-11-30"), true);
  assert.equal(isDueDayOf(duty, "2026-11-29"), false);
  assert.equal(isDueDayOf(duty, "2026-02-30"), false);
});
