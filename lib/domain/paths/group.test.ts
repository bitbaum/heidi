import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../course/data.ts";
import { selectableCourses } from "../../course/choice.ts";
import { INDUSTRY_IDS } from "../../situations/industries/names.ts";
import { groupOf, PATH_GROUPS } from "./path.ts";

test("every course's paths fall into groups a person can look through", () => {
  for (const { id } of selectableCourses(true)) {
    const paths = courseData(id).guided.paths.filter((path) => path.course === id);
    const count = Object.fromEntries(PATH_GROUPS.map((group) => [group, paths.filter((path) => groupOf(path) === group).length]));
    assert.equal(count.industry, INDUSTRY_IDS.length, `${id}: one path for each industry`);
    assert.ok(count.everyday! > 0 && count.work! > 0 && count.exam! > 0, `${id}: ${JSON.stringify(count)}`);
    for (const group of PATH_GROUPS) assert.ok(count[group]! <= 12, `${id}: ${count[group]} paths under ${group} is a wall again`);
  }
});
