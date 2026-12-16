import { test } from "node:test";
import assert from "node:assert/strict";
import { COST_PRESETS } from "../../kits/metrics/costs.ts";
import { KINDS } from "./deadlines.ts";
import { ATTEMPTS, FORMS, fillForm, isFormId } from "./forms.ts";

test("each form's choices are the values its own inputs take", () => {
  const choices = (form: keyof typeof FORMS, name: string) => (FORMS[form] as { name: string; choices?: { value: string }[] }[]).find((f) => f.name === name)!.choices!.map((c) => c.value);
  assert.deepEqual(choices("deadline", "kind"), [...KINDS]);
  assert.deepEqual(choices("cost", "preset"), COST_PRESETS.map((p) => p.key));
  assert.deepEqual(choices("loan", "reportEvery"), ["1", "3", "6", "12"]);
  assert.deepEqual(choices("deadline", "every"), ["once", "1", "3", "6", "12"]);
  assert.ok(isFormId("loan") && !isFormId("toString") && !isFormId("constructor"));
});

test("a fill asks only free models, each at most once, and checks what comes back", async () => {
  const seen: unknown[][] = [];
  let calls = 0;
  const complete = (async (req: { chain: unknown[] }) => {
    seen.push(req.chain);
    calls++;
    if (calls === 1) return { text: "not json", id: "first", link: req.chain[0] };
    return { text: JSON.stringify({ lender: { value: "Alpen Bank AG", quote: "Alpen Bank AG" }, balance: { value: "999", quote: "CHF 250'000" } }), id: "second", link: req.chain[0] };
  }) as unknown as Parameters<typeof fillForm>[2] extends { complete?: infer C } ? C : never;
  const r = await fillForm("loan", "Lender: Alpen Bank AG. Amount CHF 250'000.", { env: { GROQ_API_KEY: "x", OPENROUTER_API_KEY: "x" }, complete });
  assert.equal(r.model, "second");
  assert.deepEqual(r.values, { lender: "Alpen Bank AG" });
  assert.deepEqual(r.dropped, [{ name: "balance", why: "the number is not written in the quote" }]);
  assert.ok(calls <= ATTEMPTS);
  if (seen.length > 1) assert.ok(!seen[1]!.includes(seen[0]![0]), "the model that failed is not asked again");
  for (const chain of seen) for (const link of chain) assert.notEqual((link as { provider?: { paid?: boolean } }).provider?.paid, true);
});
