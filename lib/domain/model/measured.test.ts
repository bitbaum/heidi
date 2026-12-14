import { test } from "node:test";
import assert from "node:assert/strict";
import { GSW_ZH_MEASURED } from "../../variety/packs/gsw-zh-measured.ts";
import { belowFloor } from "./measured.ts";

test("measured 2026-12-14: only gpt-oss-120b clears the floor for Zurich German", () => {
  const offered = Object.keys(GSW_ZH_MEASURED).filter((m) => !belowFloor(m, GSW_ZH_MEASURED));
  assert.deepEqual(offered, ["openai/gpt-oss-120b"]);
});

test("no evidence is not bad evidence: an unmeasured model or course is offered", () => {
  assert.equal(belowFloor("some/new-model", GSW_ZH_MEASURED), false);
  assert.equal(belowFloor("openai/gpt-oss-20b", undefined), false);
});

test("the floor is relative to the best measured model of the course", () => {
  const row = (writeNoLeak: number, answered = 1) => ({ ranAt: "x", lines: 1, answered, writeNoLeak, writeChrf: 0, understandChrf: 0 });
  const hard = { a: row(0.3), b: row(0.25), c: row(0.1) };
  assert.equal(belowFloor("a", hard), false);
  assert.equal(belowFloor("b", hard), false);
  assert.equal(belowFloor("c", hard), true);
  assert.equal(belowFloor("a", { a: row(0.9, 0.9) }), true, "a model that leaves learners without an answer is below the floor");
});

test("standing: measured best to worst, then the unmeasured, then those below the floor", async () => {
  const { standing, UNMEASURED } = await import("./measured.ts");
  const row = (writeNoLeak: number, answered = 1) => ({ ranAt: "2026-12-14", lines: 40, answered, writeNoLeak, writeChrf: 50, understandChrf: 80 });
  const m = { best: row(0.65), next: row(0.6), weak: row(0.3), quiet: row(0.66, 0.5) };
  const order = ["weak", "unknown", "next", "quiet", "best"].sort((a, b) => standing(a, m) - standing(b, m));
  assert.deepEqual(order, ["best", "next", "unknown", "quiet", "weak"]);
  assert.equal(standing("anything", undefined), UNMEASURED);
});
