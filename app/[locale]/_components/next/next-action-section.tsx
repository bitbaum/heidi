import { multiCourse, selectableCourses } from "@/lib/course/choice";
import { pageCourseData } from "@/lib/course/request";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { knowledgeKit } from "../knowledge/knowledge-kit";
import { pathScenes } from "../profile/guided-path-section";
import { situationKit } from "../situations/situation-kit";
import { NextActionCard } from "./next-action-card";

/**
 * THE ONE NEXT ACTION (L01), gathered on the server for Home and Practice:
 * the same props on both, so the card cannot name different steps there.
 * What the learner has done is read in the browser (`next-action-card.tsx`).
 */
export async function NextActionSection({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const data = await pageCourseData();
  const course = data.course;
  const guided = data.guided;
  const paths = guided.paths.filter((path) => path.course === course.id);
  const { outlines, warmupScenes } = situationKit(locale, data);
  // A06: with HEIDI_MULTI_COURSE on, the card picks one activity across the active courses and names its course.
  const multi = multiCourse()
    ? { courses: selectableCourses(true).map((c) => ({ id: c.id, name: (c.names[locale] ?? c.names.en).name })) }
    : undefined;
  return (
    <NextActionCard
      locale={locale}
      course={course.id}
      kit={knowledgeKit(locale, data)}
      situations={{ outlines, warmupScenes }}
      paths={paths}
      scenes={pathScenes(guided, dict.situations.scenes, data)}
      t={dict.learning.next}
      talk={{ label: dict.chat.talk.home }}
      multi={multi}
    />
  );
}
