import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../../course/data.ts";
import { subjectOf } from "../../../domain/practice/subject.ts";
import { CHECK_SIZE, FORMS } from "../../../domain/check/forms.ts";
import { CARE_READINGS } from "./care-gist.ts";

const COURSES = ["de-ch", "fr-ch"] as const;

test("every reading is on a line somebody says TO the carer, and holds the word it turns on, in each course", () => {
  for (const course of COURSES) {
    const scenes = new Map(courseData(course).situations.flatMap((d) => d.situations).map((s) => [s.id, s]));
    for (const row of CARE_READINGS) {
      const line = scenes.get(row.scene)?.phrases[row.line];
      assert.equal(line?.direction, "hear", `${course} ${row.id}`);
      const [word] = course === "de-ch" ? row.de : row.fr;
      assert.ok(line!.target.includes(word), `${course} ${row.id}: «${word}» is not in «${line!.target}»`);
    }
  }
});

test("every reading meets the question standard, so none was written for nothing", () => {
  const lost: string[] = [];
  for (const course of COURSES) {
    const bank = courseData(course).bank;
    const kept = new Set([...bank.asked, ...[...bank.checks.values()].flatMap((f) => FORMS.flatMap((form) => f[form]))].map((item) => item.id.split(":").at(-1)));
    for (const row of CARE_READINGS) if (!kept.has(`care-${row.id}`)) lost.push(`${course} ${row.id}`);
  }
  assert.deepEqual(lost, []);
});

test("a care home can measure High German and French: two forms of ten, no line twice, held out of practice", () => {
  for (const course of COURSES) {
    const { checks, asked } = courseData(course).bank;
    const care = checks.get("care");
    assert.ok(care, `${course} has no care check`);
    const all = FORMS.flatMap((form) => care[form]);
    assert.equal(all.length, 2 * CHECK_SIZE);
    assert.equal(new Set(all.map(subjectOf)).size, all.length, course);
    assert.deepEqual(care.before.map((i) => i.kind), care.after.map((i) => i.kind), course);
    const ids = new Set(asked.map((item) => item.id));
    assert.ok(all.every((item) => !ids.has(item.id)), course);
    assert.ok(all.every((item) => item.kind !== "verify"), course);
  }
});
