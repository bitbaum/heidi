"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useStorageReady } from "@/lib/browser/store";
import { courseAskAllowed } from "@/lib/course/ask";
import { hasChosen, readChoice, rememberCourse, switchCourse, withPrimary, writeChoice, type CourseOption } from "@/lib/course/choice";
import type { CourseId } from "@/lib/course/registry";
import { fill } from "@/lib/i18n/fill";
import { ModalSheet } from "../shared/modal-sheet";
import { CourseChoices } from "./course-choices";

/**
 * «Which language do you want to learn?», asked ONCE per device (A06).
 *
 * Drawn by the layout only with `HEIDI_MULTI_COURSE` on and more than one
 * course offered, and opened only on a learning page (`courseAskAllowed`):
 * never over a sign-up form, a legal page or a shared phrase. A device that
 * has ever chosen (`hasChosen`) is never asked again; closing the sheet keeps
 * the course the page is in, and counts as the answer. Another course loads
 * the page again in it (`switchCourse`).
 *
 * IT SAYS BOTH CHOICES. The question is what to learn; the sentence under it
 * says what Heidi explains in (the site's language, `language`), and a
 * course that is not written in it says which language it comes in
 * (`CourseChoices`). It listed names only, and a Russian reader who chose
 * English found out about the German translations in the first exercise.
 *
 * NEVER ASKED OF SOMEBODY WITH A SEAT: their organisation chose the language
 * with the course. On a new device the question lay over «Start the check»,
 * and a wrong tap put them in another language. The seat's course is taken
 * as the answer, on whichever page they come in.
 */
export function CourseAsk({
  current,
  courses,
  signedIn,
  seat,
  language,
  t,
}: {
  current: CourseId;
  courses: readonly CourseOption[];
  /** The site's language in its own name («Русский»). */
  language: string;
  /** Signed in, the home page is the learner's own and may ask; signed out it is the public home. */
  signedIn: boolean;
  /** The course of a seat from an organisation (`orgs/store.ts`), for a device that has not chosen. */
  seat: CourseId | null;
  t: { ask: string; askBody: string; preview: string; close: string; rule: string; explainedIn: string; fromStart: string };
}) {
  const ready = useStorageReady();
  const pathname = usePathname();
  // The router's, not the window's: on the way in by a link the window still has the page before.
  const search = useSearchParams().toString();
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    if (!ready || !seat || hasChosen(window.localStorage, document.cookie)) return;
    if (seat !== current) return switchCourse(seat);
    writeChoice(window.localStorage, withPrimary(readChoice(window.localStorage), seat));
    rememberCourse(seat);
  }, [ready, seat, current]);

  if (seat || !ready || answered || courses.length < 2 || !courseAskAllowed(pathname, signedIn, search) || hasChosen(window.localStorage, document.cookie)) return null;

  const choose = (course: CourseId) => {
    if (course !== current) return switchCourse(course);
    writeChoice(window.localStorage, withPrimary(readChoice(window.localStorage), course));
    rememberCourse(course);
    setAnswered(true);
  };

  return (
    <ModalSheet title={t.ask} closeLabel={t.close} onClose={() => choose(current)}>
      <p className="mb-4 max-w-measure text-base leading-relaxed text-fg-secondary">
        {fill(t.rule, { language })} {t.askBody}
      </p>
      <CourseChoices name="ask" courses={courses} onChoose={choose} t={t} />
    </ModalSheet>
  );
}
