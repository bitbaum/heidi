/**
 * A visitor who has already answered «Which language do you want to learn?».
 *
 * WHY. The question is a sheet over the first learning page a device opens
 * (`CourseAsk`), asked once. With one course it never opened; since
 * 2026-12-24 three are offered, and a fresh browser context met it on every
 * page: each click the audits made waited out its timeout behind the sheet,
 * and the site check ran into the job's limit twice without a word.
 *
 * The audits measure the pages a learner uses, so they answer first, the way
 * a learner does: the default course, kept on the device. The key and the
 * shape are `lib/course/choice.ts`'s (`CHOICE_KEY`, `CourseChoice`).
 */
export const COURSE_CHOICE_KEY = "heidi.course.choice.v1";

export async function answeredCourse(context, course = "gsw-zh") {
  await context.addInitScript(
    ([key, primary]) => {
      try {
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ primary, paired: null, at: new Date().toISOString() }));
      } catch {
        // No storage (a blocked context): the page then asks, as it would for that visitor.
      }
    },
    [COURSE_CHOICE_KEY, course],
  );
}
