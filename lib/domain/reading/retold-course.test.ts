import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { courseData, defaultCourseData } from "../../course/data.ts";
import { COURSES, offered } from "../../course/registry.ts";
import { hasArticles } from "./retold-course.ts";

const page = (path: string) => readFileSync(new URL(`../../../app/[locale]/${path}`, import.meta.url), "utf8");

test("the retold news belongs to one course: the deployment's own", () => {
  assert.equal(hasArticles(defaultCourseData()), true);
  const others = COURSES.filter(offered).filter((course) => courseData(course.id).pack !== defaultCourseData().pack);
  assert.ok(others.length > 0, "there are other courses to hold it from");
  for (const course of others) assert.equal(hasArticles(courseData(course.id)), false, course.id);
});

test("a course without them lists none and opens none", () => {
  // Seen on the live site, 2026-12-29: the feed of Swiss French listed eighteen stories in Zurich German, each a dead end.
  assert.match(page("reading/page.tsx"), /<ForYou [^>]*retold=\{hasArticles\(course\)\}/);
  assert.match(page("reading/article/[id]/page.tsx"), /if \(!hasArticles\(course\)\) notFound\(\);/);
  const feed = page("_components/reading/for-you.tsx");
  const asks = feed.indexOf("/api/reading/articles?level=");
  const guard = feed.indexOf("if (!ready || !retold) return;");
  assert.ok(guard > 0 && asks > guard, "the feed asks for the articles before it knows the course has any");
});
