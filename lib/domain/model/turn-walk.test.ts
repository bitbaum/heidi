import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { ChainExhaustedError, type Link } from "@bitbaum/ai-kit";
import { resetLinkHealth, plan } from "./link-health.ts";
import { walkWithBudget } from "./turn-walk.ts";

const link = (model: string) => ({ provider: { id: "p", baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
const A = link("a");
const B = link("b");
const C = link("c");

/** A fake clock the attempts advance, so a 10 s timeout costs no time. */
function clock() {
  let t = 0;
  return { now: () => t, spend: (ms: number) => void (t += ms) };
}

describe("one turn's walk over the links", () => {
  beforeEach(() => resetLinkHealth());

  test("a link that hangs is abandoned at its own limit and the next one answers", async () => {
    const c = clock();
    const seen: [string, number][] = [];
    const out = await walkWithBudget({
      links: [A, B],
      budgetMs: 40_000,
      now: c.now,
      fatal: () => false,
      attempt: async (l, timeoutMs) => {
        seen.push([l.model, timeoutMs]);
        if (l === A) {
          c.spend(timeoutMs);
          throw new Error("no response");
        }
        c.spend(2_000);
        return "answer";
      },
    });
    assert.equal(out, "answer");
    assert.equal(seen[0][1], 10_000, "a link that is not the last gets ~10 s");
    assert.equal(c.now(), 12_000, "one dead link costs 10 s, not 25");
  });

  test("the last link standing gets what is left of the budget, not the short limit", async () => {
    const c = clock();
    const seen: number[] = [];
    await walkWithBudget({
      links: [A, B],
      budgetMs: 40_000,
      now: c.now,
      fatal: () => false,
      attempt: async (l, timeoutMs) => {
        seen.push(timeoutMs);
        if (l === A) {
          c.spend(timeoutMs);
          throw new Error("slow");
        }
        return "late but fine";
      },
    });
    assert.deepEqual(seen, [10_000, 25_000]);
  });

  test("the walk stops at its budget: a chain of dead links cannot run past it", async () => {
    const c = clock();
    const asked: string[] = [];
    await assert.rejects(
      walkWithBudget({
        links: [A, B, C, A, B, C],
        budgetMs: 25_000,
        now: c.now,
        fatal: () => false,
        attempt: async (l, timeoutMs) => {
          asked.push(l.model);
          c.spend(timeoutMs);
          throw new Error("dead");
        },
      }),
      ChainExhaustedError,
    );
    assert.ok(c.now() <= 25_000 + 2_000, `spent ${c.now()} ms`);
    assert.ok(asked.length < 6);
  });

  test("a fatal error (cancelled request, text already shown) ends the walk at once", async () => {
    const asked: string[] = [];
    await assert.rejects(
      walkWithBudget({
        links: [A, B],
        budgetMs: 40_000,
        fatal: (e) => (e as Error).message === "stop",
        attempt: async (l) => {
          asked.push(l.model);
          throw new Error("stop");
        },
      }),
      /stop/,
    );
    assert.deepEqual(asked, ["a"]);
  });

  test("the link that served is remembered with how long it took, and goes first next time", async () => {
    const c = clock();
    await walkWithBudget({
      links: [A, B],
      budgetMs: 40_000,
      now: c.now,
      fatal: () => false,
      attempt: async (l, timeoutMs) => {
        if (l === A) throw new Error("empty");
        c.spend(1_200);
        return "ok";
      },
    });
    assert.deepEqual(plan([A, B], []).map((l) => l.model), ["b", "a"]);
  });

  test("the first link is asked even when the budget is already spent", async () => {
    const asked: string[] = [];
    await walkWithBudget({ links: [A], budgetMs: 0, fatal: () => false, attempt: async (l) => (asked.push(l.model), "x") });
    assert.deepEqual(asked, ["a"]);
  });

  test("an empty chain is a failure that says so", async () => {
    await assert.rejects(walkWithBudget({ links: [], budgetMs: 1000, fatal: () => false, attempt: async () => "x" }), ChainExhaustedError);
  });
});
