import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY_MODEL } from "../domain/practice/model.ts";
import { NO_MEMORY } from "../domain/practice/memory.ts";
import { ledgerItem, planRun } from "../domain/situations/run.ts";
import { courseData } from "./data.ts";
import { COURSES } from "./registry.ts";

/**
 * «There are questions that don't have questions» (owner, 2026-12-31).
 *
 * In every course, whatever its language and however young its content: each
 * screen of a situation gives the learner something to do, no heard line is
 * lost, and a sitting is a sitting.
 */
for (const { id } of COURSES) {
  test(`${id}: every screen of every situation asks for something`, () => {
    for (const scene of courseData(id).runScenes) {
      for (const part of scene.parts.keys()) {
        const { steps } = planRun(scene, { model: EMPTY_MODEL, memory: NO_MEMORY, now: new Date(2026, 11, 31), part });
        const where = `${scene.id}, part ${part + 1}`;
        const tasks = steps.filter((s) => s.kind !== "replay");
        for (const step of tasks) assert.ok(step.kind === "speak" || ledgerItem(step), `${where}: ${step.id} asks nothing`);

        // Said, asked, or left for the replay at the end when nothing follows it.
        const { from, to } = scene.parts[part]!;
        const heard = scene.lines.filter((l) => l.direction === "hear" && l.index >= from && l.index <= to).map((l) => l.index);
        const met = tasks.flatMap((s) => [...s.lead.map((l) => l.line), ...(s.kind === "follow" ? [s.line] : [])]);
        assert.deepEqual(met, heard.slice(0, met.length), where);
        const mine = scene.build.some((b) => b.source.kind === "situation" && b.source.line !== undefined && b.source.line >= from && b.source.line <= to);
        if (mine) assert.deepEqual(met, heard, where);
        assert.ok(tasks.length > 0, `${where}: nothing to do`);
      }
    }
  });
}
