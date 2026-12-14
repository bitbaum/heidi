import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { MIN_GAPS, minutesFor, secondsPerLine, startScene, type Answer } from "./start.ts";

const at = (s: number) => new Date(Date.UTC(2026, 11, 14, 10, 0, s));

describe("where a reviewer starts, and how long it took others", () => {
  test("no time is claimed until enough answers say it", () => {
    const few: Answer[] = Array.from({ length: MIN_GAPS }, (_, i) => ({ reader: "r", scene: "s", at: at(i * 8) }));
    assert.equal(secondsPerLine(few), null, "MIN_GAPS answers make only MIN_GAPS - 1 gaps");
    const enough = [...few, { reader: "r", scene: "s", at: at(MIN_GAPS * 8) }];
    assert.deepEqual(secondsPerLine(enough), { seconds: 8, gaps: MIN_GAPS });
  });

  test("a pause longer than one sitting, another reader or another scene is not a gap", () => {
    const answers: Answer[] = [];
    for (let i = 0; i <= MIN_GAPS; i++) answers.push({ reader: "a", scene: "s", at: at(i * 6) });
    answers.push({ reader: "a", scene: "s", at: at(MIN_GAPS * 6 + 3600) }); // came back an hour later
    answers.push({ reader: "b", scene: "s", at: at(1) }); // somebody else
    answers.push({ reader: "a", scene: "t", at: at(2) }); // another scene
    assert.deepEqual(secondsPerLine(answers), { seconds: 6, gaps: MIN_GAPS });
  });

  test("minutes round to whole ones and never say zero", () => {
    assert.equal(minutesFor(20, 9), 3);
    assert.equal(minutesFor(2, 5), 1);
  });

  test("the least-answered scene is offered, the first listed on a tie", () => {
    const scenes = [{ id: "care-a", lines: 20 }, { id: "care-b", lines: 10 }, { id: "work", lines: 20 }];
    assert.equal(startScene(scenes, new Map())?.id, "care-a");
    assert.equal(startScene(scenes, new Map([["care-a", 5]]))?.id, "care-b");
    assert.equal(startScene(scenes, new Map([["care-a", 20], ["care-b", 10]]))?.id, "work");
  });
});
