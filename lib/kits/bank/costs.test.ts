import { test } from "node:test";
import assert from "node:assert/strict";
import type { CamtEntry } from "./camt.ts";
import { alreadyKnown, costSuggestions, guessPreset } from "./costs.ts";

const debit = (amount: number, party: string | null, extra: Partial<CamtEntry> = {}): CamtEntry => ({ amount, currency: "CHF", reversal: false, status: "BOOK", booked: "2026-11-30", value: null, ref: null, party, text: null, ...extra });

test("a category is guessed from well-known payees, on whole words only", () => {
  assert.equal(guessPreset("Hetzner Online GmbH", null), "hosting");
  assert.equal(guessPreset("Stripe Payments Europe", null), "payment-fees");
  assert.equal(guessPreset("Ausgleichskasse Zürich", null), "people");
  assert.equal(guessPreset(null, "Lohnzahlung November"), "people");
  assert.equal(guessPreset("Mahvash Design", null), null);
  assert.equal(guessPreset("Bäckerei Frei", null), null);
});

test("a payment that is probably an entered cost is recognised", () => {
  const known = [
    { note: "Hosting at Hetzner", amount: 36_045, recurring: true },
    { note: "Accountant", amount: 120_000, recurring: true },
    { note: "Laptop", amount: 199_000, recurring: false },
  ];
  assert.equal(alreadyKnown({ party: "Hetzner Online GmbH", amount: 40_000 }, known), "Hosting at Hetzner");
  assert.equal(alreadyKnown({ party: "Treuhand Muster", amount: 120_500 }, known), "Accountant");
  // A one-time cost is not a match for a new payment of the same amount.
  assert.equal(alreadyKnown({ party: "Shop", amount: 199_000 }, known), null);
});

test("only booked payments out become suggestions, largest first, reversals left out", () => {
  const s = costSuggestions(
    [debit(120_000, "Kunde AG"), debit(-36_045, "Hetzner Online GmbH"), debit(-500_000, "Treuhand Muster"), debit(-9_900, "Figma", { reversal: true }), debit(-1_000, "X", { status: "PDNG" })],
    [],
  );
  assert.deepEqual(s.map((x) => [x.index, x.amount, x.guess]), [
    [2, 500_000, null],
    [1, 36_045, "hosting"],
  ]);
});

test("a payee added before gets the owner's own category, over any guess", () => {
  const known = [{ note: "Treuhand Muster", amount: 50_000, recurring: false, preset: "tools" }, { note: "Stripe fees", amount: 1, recurring: false, preset: "other" }];
  const s = costSuggestions([debit(-80_000, "Treuhand Muster AG"), debit(-2_000, "Stripe Payments Europe")], known);
  assert.deepEqual(s.map((x) => x.guess), ["tools", "other"]);
});
