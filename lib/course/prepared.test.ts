import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import v8 from "node:v8";
import { courseBank } from "../domain/practice/published.ts";
import { createQuestionStandard } from "../domain/questions/bank.ts";
import { courseData } from "./data.ts";
import { preparedCourse } from "./prepared.ts";

/**
 * The release's prepared courses (`prepared.ts`). That a file holds the same
 * course is checked where it is written (`scripts/prepare-courses.mjs`); here:
 * the build writes them, the release carries them, and a file keeps what the
 * code relies on.
 */
const root = new URL("../../", import.meta.url);

test("outside production the questions come from the source", () => {
  // The test run itself reads the files (`pnpm run test`): they were made from this source a moment before.
  process.env.HEIDI_PREPARED = "off";
  assert.equal(preparedCourse("en"), null);
  assert.equal(preparedCourse("no-such-course"), null);
});

test("the build prepares the courses first, and the release carries the files", () => {
  const { scripts } = JSON.parse(readFileSync(new URL("package.json", root), "utf8")) as { scripts: Record<string, string> };
  assert.match(scripts.build!, /pnpm run prepare:courses && next build$/);
  assert.match(readFileSync(new URL("next.config.mjs", root), "utf8"), /outputFileTracingIncludes: \{ "\/\*\*": \["\.\/prepared\/\*\.bin"\] \}/);
});

test("a course comes back from its file with its questions still shared between its parts", () => {
  const { bank, runScenes } = courseData("rm");
  const back = v8.deserialize(v8.serialize({ bank, runScenes })) as { bank: typeof bank; runScenes: typeof runScenes };
  assert.deepEqual(back.bank, bank);
  assert.deepEqual(back.runScenes, runScenes);
  const items = new Set(back.bank.items);
  assert.ok(back.bank.asked.every((item) => items.has(item)), "practice asks the very objects the bank holds");
});

test("a standard that takes up the kept claims judges as the one that chose them", () => {
  const { course, pack, situations } = courseData("rm");
  const bank = courseBank(course, pack, situations);
  const chose = createQuestionStandard(pack, situations);
  chose.standardBank(bank.items);
  const kept = createQuestionStandard(pack, situations);
  kept.takeUp(chose.claims());
  assert.deepEqual(bank.items.map(kept.askedAlone), bank.items.map(chose.askedAlone));
});
