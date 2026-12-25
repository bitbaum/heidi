import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSES, DEFAULT_COURSE } from "./registry.ts";
import { courseData } from "./data.ts";
import { courseOffers, offersOf, unoffered } from "./offers.ts";
import { navGroups } from "../i18n/routes.ts";
import { CULTURE_RECORDS } from "../culture/records.ts";

/**
 * A door is offered only where the course has something behind it
 * (`offers.ts`). Walked 2026-12-17: «Grammar» opened a heading over nothing in
 * the four courses from zero, «Customs» opened Zurich's customs, and the
 * warm-up was linked from the home page and practice in courses without one.
 */

test("each answer is read from the course's own data", () => {
  const none = offersOf({ grammar: [] }, {});
  assert.deepEqual(none, { grammar: false, culture: false, warmup: false, dialects: false });
  assert.deepEqual(unoffered(none), ["grammar", "culture", "dialect"]);
  // An empty ladder is no warm-up.
  assert.equal(offersOf({ grammar: [] }, { warmup: { opener: "", tiers: [] } }).warmup, false);
  assert.deepEqual(unoffered(offersOf({ grammar: [{ id: "x", band: "b", examples: [] }] }, { culture: CULTURE_RECORDS.slice(0, 1) })), ["dialect"]);
});

test("the default course offers every door, so its menu is as it was", () => {
  const offers = courseOffers(courseData(DEFAULT_COURSE.id));
  assert.deepEqual(offers, { grammar: true, culture: true, warmup: true, dialects: true });
  assert.deepEqual(navGroups(unoffered(offers)), navGroups());
});

test("a course without grammar topics or culture records has neither in its menu", () => {
  for (const course of COURSES.filter((c) => c.id !== DEFAULT_COURSE.id)) {
    const data = courseData(course.id);
    const hidden = unoffered(courseOffers(data));
    const listed = navGroups(hidden).flatMap((group) => group.routes.map((route) => route.key));
    assert.equal(listed.includes("grammar"), data.display.grammar.length > 0, course.id);
    assert.equal(listed.includes("culture"), courseOffers(data).culture, course.id);
    assert.equal(listed.includes("dialect"), Boolean(data.display.family?.atlas), course.id);
    assert.ok(listed.includes("vocabulary") && listed.includes("situations"), `${course.id} keeps the pages it has`);
  }
});
