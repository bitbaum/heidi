import { test } from "node:test";
import assert from "node:assert/strict";
import { GOEHNER } from "./goehner.ts";
import { checkReport, descriptionWords, dueDay, emptyReport, readReport, totals, type FinalReport } from "./report.ts";

const full = (): FinalReport => ({
  ...emptyReport(),
  projectNumber: "2026-123",
  title: "Learning the language of the city",
  from: "2026-01-01",
  until: "2026-12-31",
  holder: { name: "Verein X", address: "Street 1, 8000 Town", contact: "A. Person", partners: "" },
  description: { course: "Ran all year.", goals: "Most goals reached.", difficulties: "Recruiting.", successes: "Two schools joined.", statistics: "", sustainability: "Fees cover the hosting.", continuation: "" },
  reach: [{ label: "People active in 30 days", value: "120", status: "measured" }],
  budget: [
    { line: "Development", budget: 2_000_000, actual: 2_100_000, comment: "One more feature." },
    { line: "Hosting", budget: 300_000, actual: 300_000 },
  ],
  funders: [
    { name: GOEHNER.funder, amount: 1_500_000, confirmed: true, addressee: true },
    { name: "Own funds", amount: 900_000, confirmed: true },
  ],
  surplus: "",
});

test("the form's due day is six months after the project ends, as the leaflet says", () => {
  assert.equal(GOEHNER.dueMonthsAfterEnd, 6);
  assert.match(GOEHNER.due, /6 Monate nach Abschluss/);
  assert.equal(dueDay({ until: "2026-12-31" }), "2027-06-30");
  assert.equal(dueDay({ until: "2026-08-31" }), "2027-02-28");
  assert.equal(dueDay({ until: "" }), null);
});

test("accounts and funding are computed, and a complete report has nothing missing", () => {
  const r = full();
  assert.deepEqual(totals(r), { budget: 2_300_000, actual: 2_400_000, variance: 100_000, funded: 2_400_000, confirmed: 2_400_000, balance: 0 });
  assert.deepEqual(checkReport(r), []);
  assert.equal(descriptionWords(r), 14);
});

test("the check names what the form asks for and the report lacks", () => {
  const r = full();
  r.description.goals = "";
  r.reach = [];
  r.budget[1]!.actual = 250_000;
  r.funders = r.funders.map((f) => ({ ...f, addressee: false }));
  r.media = [1, 2, 3, 4].map((i) => ({ title: `Report ${i}`, url: "" }));
  const issues = checkReport(r);
  assert.deepEqual(issues, [
    { kind: "missing", field: "description.goals" },
    { kind: "missing", field: "description.statistics" },
    { kind: "too-many-media", count: 4 },
    { kind: "variance-uncommented", line: "Hosting", variance: -50_000 },
    { kind: "addressee-missing" },
    { kind: "surplus-unexplained", balance: 50_000 },
  ]);
});

test("a stored report is read defensively: unknown fields dropped, links checked, amounts whole", () => {
  const r = readReport({ title: "T", evil: "<script>", media: [{ title: "Paper", url: "javascript:alert(1)" }], budget: [{ line: "A", budget: 10.6, actual: "x" }], reach: [{ label: "L", value: "1", status: "made-up" }] });
  assert.equal((r as Record<string, unknown>).evil, undefined);
  assert.deepEqual(r.media, [{ title: "Paper", url: "" }]);
  assert.deepEqual(r.budget, [{ line: "A", budget: 11, actual: 0 }]);
  assert.equal(r.reach[0]!.status, "refused");
  assert.equal(r.funder, GOEHNER.funder);
});
