import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const APP = join(import.meta.dirname, "..", "..", "app");
const read = (path: string) => readFileSync(join(APP, path), "utf8");

/**
 * Public content stays the deployment's own course (A06): the sitemap and
 * robots never read the learner's course, and a course still being written
 * that a preview serves says noindex on every page.
 */
test("the sitemap and robots are the deployment's own course, whatever a cookie says", () => {
  for (const file of ["sitemap.ts", "robots.ts"]) {
    const code = read(file);
    assert.doesNotMatch(code, /requestCourse|pageCourseData|routeCourse|course\/request|cookies\(/, `${file} reads the request's course`);
  }
});

test("a building course is noindex wherever the layout renders it", () => {
  const layout = read("[locale]/layout.tsx");
  assert.match(layout, /!offered\(course\.course\) && <meta name="robots" content="noindex, nofollow" \/>/);
});
