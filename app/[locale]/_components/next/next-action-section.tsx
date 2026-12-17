import { multiCourse, selectableCourses } from "@/lib/course/choice";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import type { Locale } from "@/lib/i18n/locales";
import { knowledgeKit } from "../knowledge/knowledge-kit";
import { pathScenes } from "../profile/guided-path-section";
import { situationKit } from "../situations/situation-kit";
import { NextActionCard } from "./next-action-card";
import { courseLean, startLean } from "@/lib/course/lean";

/**
 * THE ONE NEXT ACTION (L01), gathered on the server for Home and Progress:
 * the same props on both, so the card cannot name different steps there.
 * /practice draws no card: its next lesson is the path list's (same plan).
 * What the learner has done is read in the browser (`next-action-card.tsx`).
 */
export async function NextActionSection({ locale }: { locale: Locale }) {
  const dict = await pageDictionary(locale);
  const data = await pageCourseData();
  const course = data.course;
  const guided = data.guided;
  const paths = guided.paths.filter((path) => path.course === course.id);
  const { outlines, warmupScenes, warmupLadder } = situationKit(locale, data);
  // A06: with HEIDI_MULTI_COURSE on, the card picks one activity across the active courses and names its course.
  const multi = multiCourse()
    ? { courses: selectableCourses(true).map((c) => ({ id: c.id, name: (c.names[locale] ?? c.names.en).name })) }
    : undefined;
  return (
    <NextActionCard
      locale={locale}
      course={course.id}
      kit={knowledgeKit(locale, data)}
      situations={{ outlines, warmupScenes, warmupLadder }}
      paths={paths}
      scenes={pathScenes(guided, dict.situations.scenes, data)}
      t={dict.learning.next}
      whyT={dict.practice.roundWhy}
      lean={startLean(courseLean(data))}
      multi={multi}
    />
  );
}
