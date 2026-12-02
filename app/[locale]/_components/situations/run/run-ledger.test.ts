import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

/**
 * The guided run writes its answers into the ONE ledger, and keeps its place.
 *
 * A source scan, because the defect it guards against compiles and renders:
 * a run that advanced without recording would look exactly the same on the
 * screen, and the situation would read «Neu» after the learner had gone
 * through all of it.
 */
const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");

test("every answered step of a run is recorded like a practice answer", () => {
  const run = read("./situation-run.tsx");
  assert.match(run, /ledgerItem\(step\)/, "the step's own practice item is what gets recorded");
  assert.match(run, /commitAnswer\(\{ item, outcome, first: true, kind: "taught", how: /);
  assert.doesNotMatch(run, /recordAnswer\(/, "the browser's one writer is `commitAnswer`; a second would write the ledger twice");
});

test("the place in a run is kept, and a finished run is cleared", () => {
  const run = read("./situation-run.tsx");
  assert.match(run, /openRun\(scene, runStore\.read\(\)/, "a run left half way is picked up at its step");
  assert.match(run, /if \(over\) runStore\.clear\(\);\s+else runStore\.write\(run\);/);
});

test("saying a line aloud is held to the run's scene and is never marked", () => {
  const speak = read("./speak-step.tsx");
  assert.match(speak, /usePlan\(\{ scene: step\.scene, task: step\.task\.id \}\)/);
  assert.doesNotMatch(speak, /score|verdict=|meaningYes/i, "nothing here judges how a line was said");
});
