import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { courseData } from "../../course/data.ts";
import { COURSES, offered } from "../../course/registry.ts";
import { readNewOrg } from "./store.ts";
import { orgStarts, seatCourse } from "./start.ts";

test("a seat starts in each course the organisation holds, in its order, on a page that course has", () => {
  const open = COURSES.filter(offered).map((course) => course.id);
  const starts = orgStarts({ sector: "care", courses: open });
  assert.deepEqual(starts.map((start) => start.course), open);
  for (const start of starts) {
    assert.equal(start.check, courseData(start.course).bank.checks.has("care"), start.course);
    assert.equal(start.path, start.check ? "check/care" : "practice", `${start.course}: a check it does not have is a 404`);
  }
});

test("Zurich German keeps its check for a care home; a course without care scenes starts on its path", () => {
  assert.deepEqual(orgStarts({ sector: "care", courses: ["gsw-zh"] }), [{ course: "gsw-zh", path: "check/care", check: true }]);
});

test("a course that is not open, or not known, starts nobody", () => {
  const closed = COURSES.filter((course) => !offered(course)).map((course) => course.id);
  assert.deepEqual(orgStarts({ sector: "care", courses: [...closed, "no-such-course"] }), []);
});

test("the owner's form sends every course ticked, not only the last one", () => {
  const form = { name: "Seeblick", sector: "care", seats: "12", passDays: "42" };
  assert.deepEqual(readNewOrg({ ...form, courses: ["gsw-zh", "de-ch"] }, ["care"])?.courses, ["gsw-zh", "de-ch"]);
  // `Object.fromEntries(form)` keeps one value per name: the page must read the ticks with `getAll`.
  const page = readFileSync("app/[locale]/manage/orgs/page.tsx", "utf8");
  assert.match(page, /form\.getAll\("courses"\)/);
});

test("a seat answers which language to learn, and running an organisation does not", () => {
  const open = ["gsw-zh", "de-ch", "fr-ch"] as const;
  assert.equal(seatCourse([{ role: "member", courses: ["de-ch", "fr-ch"] }], "gsw-zh", open), "de-ch");
  assert.equal(seatCourse([{ role: "member", courses: ["de-ch", "gsw-zh"] }], "gsw-zh", open), "gsw-zh");
  assert.equal(seatCourse([{ role: "member", courses: ["en"] }], "gsw-zh", open), null, "a course this site does not offer");
  assert.equal(seatCourse([{ role: "admin", courses: ["de-ch"] }], "gsw-zh", open), null);
  assert.equal(seatCourse([], "gsw-zh", open), null);
});
