import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { check, fill, type Field } from "./fill.ts";

const DOC = `Loan agreement between Alpen Bank AG ("Lender") and Example GmbH.
1. Amount: CHF 250'000.
2. Interest: 6.5 % per year, paid monthly.
3. Covenants: the Borrower keeps at least CHF 100'000 in cash at all times.
4. Reporting: monthly financial statements within 30 days after each month end.
5. Maturity: 31 March 2028 (2028-03-31).`;

const FIELDS: Field[] = [
  { name: "lender", kind: "text", about: "who lends" },
  { name: "balance", kind: "money", about: "amount lent" },
  { name: "rate", kind: "number", about: "interest in percent a year" },
  { name: "minCash", kind: "money", about: "minimum cash covenant" },
  { name: "minMrr", kind: "money", about: "minimum MRR covenant" },
  { name: "reportEvery", kind: "choice", about: "how often reports are due", choices: [{ value: "1", means: "monthly" }, { value: "3", means: "quarterly" }] },
  { name: "reportDays", kind: "number", about: "days after period end" },
  { name: "maturity", kind: "date", about: "when the loan ends" },
];

test("values with a quote from the text, and the digits in the quote, are kept", async () => {
  const reply = JSON.stringify({
    lender: { value: "Alpen Bank AG", quote: "Alpen Bank AG (\"Lender\")" },
    balance: { value: "250000", quote: "Amount: CHF 250'000." },
    rate: { value: "6.5", quote: "6.5 % per year" },
    minCash: { value: "100000", quote: "at least CHF 100'000 in cash" },
    minMrr: null,
    reportEvery: { value: "1", quote: "monthly financial statements" },
    reportDays: { value: "30", quote: "within 30 days after each month end" },
    maturity: { value: "2028-03-31", quote: "31 March 2028" },
  });
  const r = await fill(FIELDS, DOC, async () => ({ text: `Here you go:\n${reply}`, model: "m1" }));
  assert.deepEqual(r.values, { lender: "Alpen Bank AG", balance: "250000", rate: "6.5", minCash: "100000", reportEvery: "1", reportDays: "30", maturity: "2028-03-31" });
  assert.equal(r.quotes.balance, "Amount: CHF 250'000.");
  assert.deepEqual(r.dropped, []);
  assert.equal(r.model, "m1");
});

test("a made-up quote, a computed number or a foreign option is dropped, with why", () => {
  const f = (name: string) => FIELDS.find((x) => x.name === name)!;
  assert.deepEqual(check(f("balance"), { value: "300000", quote: "Amount: CHF 300'000." }, DOC), { why: "the quote is not in the text" });
  assert.deepEqual(check(f("balance"), { value: "2500000", quote: "Amount: CHF 250'000." }, DOC), { why: "the number is not written in the quote" });
  assert.deepEqual(check(f("reportEvery"), { value: "2", quote: "monthly financial statements" }, DOC), { why: "not one of the form's options" });
  assert.deepEqual(check(f("maturity"), { value: "2028-02-30", quote: "31 March 2028" }, DOC), { why: "not a calendar day" });
  assert.deepEqual(check(f("maturity"), { value: "2029-03-31", quote: "31 March 2028" }, DOC), { why: "the year is not in the quote" });
  assert.deepEqual(check(f("rate"), { value: "6.5" }, DOC), { why: "no quote from the text" });
  assert.equal(check(f("minMrr"), null, DOC), null);
  const name: Field = { name: "name", kind: "text", about: "a person's name", verbatim: true };
  assert.deepEqual(check(name, { value: "Anna Muster", quote: "Alpen Bank AG" }, DOC), { why: "the value is not in its quote" });
  assert.deepEqual(check(name, { value: "Alpen Bank AG", quote: "between Alpen Bank AG" }, DOC), { value: "Alpen Bank AG", quote: "between Alpen Bank AG" });
  // Whitespace and case in the quote do not matter.
  assert.deepEqual(check(f("lender"), { value: "Alpen Bank AG", quote: "loan agreement   between alpen bank ag" }, DOC), { value: "Alpen Bank AG", quote: "loan agreement   between alpen bank ag" });
});

test("a reply that does not parse goes to the next model; none at all fills nothing", async () => {
  const seen: number[] = [];
  const r = await fill(FIELDS, DOC, async (_m, attempt) => {
    seen.push(attempt);
    if (attempt === 0) throw new Error("timeout");
    if (attempt === 1) return { text: "Sorry, I cannot.", model: "m2" };
    return { text: JSON.stringify({ balance: { value: "250000", quote: "CHF 250'000" } }), model: "m3" };
  });
  assert.deepEqual(seen, [0, 1, 2]);
  assert.deepEqual(r.values, { balance: "250000" });
  const none = await fill(FIELDS, DOC, async () => ({ text: "no", model: "x" }));
  assert.deepEqual(none, { values: {}, quotes: {}, dropped: [], model: null });
});

test("the forms kit imports nothing from the app it lives in", () => {
  const dir = new URL(".", import.meta.url).pathname;
  for (const file of readdirSync(dir).filter((x) => /\.tsx?$/.test(x))) {
    for (const [, spec] of readFileSync(join(dir, file), "utf8").matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
      assert.ok(spec.startsWith("./") || spec.startsWith("node:"), `${file} imports ${spec}`);
    }
  }
});
