import { defaultCourseData, type CourseData } from "../../course/data.ts";

/**
 * WHETHER A COURSE HAS THE RETOLD NEWS. Articles are retold once, in the
 * deployment's own course (`api/cron/reading`), and carry no course. The
 * reading feed listed them in every course all the same: a learner of Swiss
 * French was offered «Zrugg i d Serie» and «Leerkündige gaht abe», marked
 * as French for a screen reader, and the page behind each said «not found»
 * (seen on the live site, 2026-12-29: eighteen such rows).
 *
 * One rule now, for the feed (`reading/page.tsx`, `ForYou`) and for the
 * article's own page. When articles are retold per course, this is the
 * place that changes.
 */
export function hasArticles(course: Pick<CourseData, "pack">): boolean {
  return course.pack === defaultCourseData().pack;
}
