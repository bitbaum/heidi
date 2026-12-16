import { test } from "node:test";
import assert from "node:assert/strict";
import { ACTIVE_COURSE } from "./registry.ts";
import { courseData } from "./data.ts";
import { DISPLAY } from "../variety/display.ts";
import { SITUATIONS } from "../situations/active.ts";
import { resolveCourse } from "./choice.ts";

test("the default course's data is exactly what the module-level aliases hold", () => {
  const data = courseData(ACTIVE_COURSE.id);
  assert.deepEqual(data.display, DISPLAY);
  assert.deepEqual(data.situations, SITUATIONS);
  assert.equal(courseData(ACTIVE_COURSE.id), data, "built once, then kept");
});

test("another course's data is its own: its pack, its situations, its projection", () => {
  const other = courseData("de-ch");
  assert.equal(other.pack.tag, "de-CH");
  assert.equal(other.display.tag, "de-CH");
  assert.notEqual(other.display.tag, DISPLAY.tag);
  for (const pack of other.situations) assert.equal(pack.variety, "de-CH");
  assert.throws(() => courseData("nope" as never));
});

test("with the switch off, every request is the build's course, whatever the cookie says", () => {
  assert.equal(resolveCourse("de-ch", false), ACTIVE_COURSE);
  assert.equal(resolveCourse("de-ch", true).id, "de-ch");
  assert.equal(resolveCourse("klingon", true), ACTIVE_COURSE);
});
