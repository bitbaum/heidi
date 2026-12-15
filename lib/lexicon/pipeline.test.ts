import { test } from "node:test";
import assert from "node:assert/strict";
import { PIPELINE_AREAS, planned, runPipeline } from "./pipeline.ts";
import { DRAFT_AREAS } from "./forms.ts";

test("Bern and Valais: both on the roadmap, its head and its end", () => {
  for (const area of PIPELINE_AREAS) assert.ok(planned(area), area);
});

for (const area of PIPELINE_AREAS) {
  test(`${area}: every stage measured, none skipped, nothing shipped before it is confirmed`, () => {
    const run = runPipeline(area);
    assert.deepEqual(run.stages.map((s) => s.id), ["sources", "purity", "drafting", "review", "ship"]);
    // Sources: counted, the gap left open rather than filled.
    assert.equal(run.coverage.known + run.coverage.unknown, run.coverage.headwords);
    assert.ok(run.coverage.known > 0 && run.coverage.unknown > 0);
    // Purity: no form in the grid is one the atlas gives as another area's, with this one home.
    assert.deepEqual(run.foreign, []);
    // Drafting follows the writing test.
    assert.equal(run.draftAllowed, DRAFT_AREAS.includes(area));
    // Review: every known form waits for native speakers; nothing is confirmed yet.
    assert.ok(run.queue.length > 0);
    assert.ok(run.queue.every((q) => q.area === area && q.form.status !== "draft"));
    // Ship: closed.
    assert.equal(run.stages.find((s) => s.id === "ship")!.done, false);
  });
}

test("Valais is sources only: the author may not draft there", () => {
  assert.equal(runPipeline("wallisertitsch").draftAllowed, false);
});
