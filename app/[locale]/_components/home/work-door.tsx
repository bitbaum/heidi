"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { handOver } from "@/lib/browser/handed-over";
import { switchCourse, type CourseOption } from "@/lib/course/choice";
import { cleanSource, SOURCE_MAX } from "@/lib/domain/made/source";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { CourseChoices } from "../course/course-choices";
import { TextField } from "../shared/text-field";

/**
 * «PASTE YOUR JOB. LEARN THE LANGUAGE IT NEEDS.» The whole idea is the box:
 * a job advertisement, a link or a sentence goes in here, on the front page
 * and without an account, and the next screen is a path made from it. Somebody
 * who has not said which language yet is asked after the box, not before it.
 */
export function WorkDoor({ locale, next, courses, t, micT, pick, words }: {
  locale: Locale;
  /** The path page. */
  next: string;
  /** Given where nobody has chosen a language yet. */
  courses?: readonly CourseOption[];
  t: Dictionary["learningPath"];
  micT: Dictionary["chat"];
  pick: string;
  words: { preview: string; explainedIn: string; fromStart: string };
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [asking, setAsking] = useState(false);
  const ready = cleanSource(text) !== null;
  const go = () => {
    if (!ready) return;
    if (courses) return setAsking(true);
    handOver(text);
    router.push(next);
  };
  return (
    <form className="mt-6 max-w-2xl" onSubmit={(event) => { event.preventDefault(); go(); }} data-work-door>
      <TextField micT={micT} locale={locale} label={t.own.what} placeholder={t.own.example} multiline rows={4} maxLength={SOURCE_MAX} value={text} onValueChange={(value) => { setText(value); setAsking(false); }} />
      {asking && courses ? (
        <div className="mt-5" data-work-door-language>
          <h3 className="mb-3 mt-0 font-heading text-lg font-semibold leading-snug text-fg-primary">{pick}</h3>
          <CourseChoices name="ask" courses={courses} onChoose={(course) => { handOver(text); switchCourse(course, window.localStorage, () => window.location.assign(next)); }} t={words} />
        </div>
      ) : (
        <button type="submit" disabled={!ready} className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-base font-semibold text-on-action hover:opacity-90 disabled:opacity-60 sm:w-auto" data-work-door-go>
          {t.own.suggest}
        </button>
      )}
      <p className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.made.doorNote}</p>
    </form>
  );
}
