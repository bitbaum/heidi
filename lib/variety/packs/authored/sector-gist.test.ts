import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../../course/data.ts";
import { subjectOf } from "../../../domain/practice/subject.ts";
import { CHECK_SIZE, FORMS } from "../../../domain/check/forms.ts";
import { CARE_READINGS } from "./care-gist.ts";
import { HOSPITAL_READINGS } from "./hospital-gist.ts";
import { EMPLOYERS_READINGS } from "./employers-gist.ts";
import { RELOCATION_READINGS } from "./relocation-gist.ts";
import { SCHOOL_READINGS } from "./school-gist.ts";

const COURSES = ["de-ch", "fr-ch"] as const;
/** Each sector with readings: its id, the prefix its questions carry, its rows. */
const SECTORS = [
  { id: "care", prefix: "care", readings: CARE_READINGS },
  { id: "hospitals", prefix: "hospital", readings: HOSPITAL_READINGS },
  { id: "schools", prefix: "school", readings: SCHOOL_READINGS },
  { id: "relocation", prefix: "relocation", readings: RELOCATION_READINGS },
  { id: "employers", prefix: "employers", readings: EMPLOYERS_READINGS },
] as const;

test("every reading is on a line somebody says TO the learner, and holds the word it turns on, in each course", () => {
  for (const course of COURSES) {
    const scenes = new Map(courseData(course).situations.flatMap((d) => d.situations).map((s) => [s.id, s]));
    for (const row of SECTORS.flatMap((sector) => sector.readings)) {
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
    for (const { prefix, readings } of SECTORS) for (const row of readings) if (!kept.has(`${prefix}-${row.id}`)) lost.push(`${course} ${prefix} ${row.id}`);
  }
  assert.deepEqual(lost, []);
});

test("each sector can measure High German and French: two forms of ten, no line twice, held out of practice", () => {
  for (const course of COURSES) {
    const { checks, asked } = courseData(course).bank;
    const ids = new Set(asked.map((item) => item.id));
    for (const { id } of SECTORS) {
      const where = `${course} ${id}`;
      const check = checks.get(id);
      assert.ok(check, `${where} has no check`);
      const all = FORMS.flatMap((form) => check[form]);
      assert.equal(all.length, 2 * CHECK_SIZE, where);
      assert.equal(new Set(all.map(subjectOf)).size, all.length, where);
      assert.deepEqual(check.before.map((i) => i.kind), check.after.map((i) => i.kind), where);
      assert.ok(all.every((item) => !ids.has(item.id) && item.kind !== "verify"), where);
    }
  }
});
