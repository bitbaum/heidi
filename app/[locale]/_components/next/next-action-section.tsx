import { multiCourse, selectableCourses } from "@/lib/course/choice";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { activeGuided } from "@/lib/variety/guided";
import { knowledgeKit } from "../knowledge/knowledge-kit";
import { pathScenes } from "../profile/guided-path-section";
import { situationKit } from "../situations/situation-kit";
import { NextActionCard } from "./next-action-card";

/**
 * THE ONE NEXT ACTION (L01), gathered on the server for Home and Practice:
 * the same props on both, so the card cannot name different steps there.
 * What the learner has done is read in the browser (`next-action-card.tsx`).
 */
export function NextActionSection({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const guided = activeGuided();
  const paths = guided.paths.filter((path) => path.course === ACTIVE_COURSE.id);
  const { outlines, warmupScenes } = situationKit(locale);
  // A06: with HEIDI_MULTI_COURSE on, the card picks one activity across the active courses and names its course.
  const multi = multiCourse()
    ? { courses: selectableCourses(true).map((c) => ({ id: c.id, name: (c.names[locale] ?? c.names.en).name })) }
    : undefined;
  return (
    <NextActionCard
      locale={locale}
      course={ACTIVE_COURSE.id}
      kit={knowledgeKit(locale)}
      situations={{ outlines, warmupScenes }}
      paths={paths}
      scenes={pathScenes(guided, dict.situations.scenes)}
      t={dict.learning.next}
      talk={{ label: dict.chat.talk.home }}
      multi={multi}
    />
  );
}
