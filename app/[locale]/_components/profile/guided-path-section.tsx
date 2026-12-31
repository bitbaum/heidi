import type { Guided } from "@/lib/variety/guided";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import type { CourseData } from "@/lib/course/data";
import { activitiesAt } from "@/lib/domain/exchange/activity";
import { exchangeEnabled } from "@/lib/domain/exchange/enabled";
import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { playablePool } from "@/lib/domain/play/subject";
import { testable } from "@/lib/domain/practice/mode";
import { askableLines } from "@/lib/domain/practice/situation-strength";
import type { Locale } from "@/lib/i18n/locales";
import { GuidedPath } from "./guided-path";
import { warmupLadder, warmupScenes } from "../../warmup/items";
import { sameSkillAs } from "@/lib/situations/skills";

export async function GuidedPathSection({ locale, titles, compact, short }: {
  locale: Locale;
  titles: Readonly<Record<string, { title: string }>>;
  compact?: boolean;
  /** On a phone, the next lesson and a way to the whole path (`/practice/path`). */
  short?: boolean;
}) {
  const data = await pageCourseData();
  const guided = data.guided;
  const paths = guided.paths.filter((path) => path.course === data.course.id);
  if (paths.length === 0) return null;
  const lessons = [...new Set(paths.flatMap((path) => path.lessons))];
  const byLesson = Object.fromEntries(lessons.map((id) => [id, activitiesAt(guided.activities ?? [], id)]).filter(([, found]) => found.length > 0));
  const dictionary = await pageDictionary(locale);
  const pair = { t: dictionary.stammtisch.exchange.activity, byLesson, exchange: exchangeEnabled() };
  return <GuidedPath locale={locale} course={data.course.id} paths={paths} scenes={pathScenes(guided, titles, data)} checkpoints={guided.checkpoints} lt={dictionary.learning.path} pair={pair} compact={compact} short={short} warmupScenes={warmupScenes(data)} warmupLadder={warmupLadder(data)} skills={pathSkills(guided, titles, data)} pathT={dictionary.learningPath} />;
}

/**
 * «Same skill as in …» (L06): for each lesson, up to two other scenes that
 * practise the same skill, those on a guided path first, by title.
 */
function pathSkills(guided: Guided, titles: Readonly<Record<string, { title: string }>>, data: CourseData) {
  const lessons = [...new Set(guided.paths.flatMap((path) => path.lessons))];
  const same = sameSkillAs(lessons, data.situations, lessons);
  return Object.fromEntries(Object.entries(same).map(([id, entries]) => [
    id,
    entries.map(({ skill, scenes }) => ({ skill, titles: scenes.slice(0, 2).map((scene) => titles[scene]?.title ?? scene) })),
  ]));
}

export function pathScenes(guided: Guided, titles: Readonly<Record<string, { title: string }>>, data: CourseData) {
  const lines = askableLines(data.bank.asked);
  const levels = new Map(data.outlines.map((outline) => [outline.id, outline.level]));
  return Object.fromEntries(guided.paths.flatMap((path) => path.lessons).map((id) => [
    id,
    {
      title: titles[id]?.title ?? id,
      rolePlay: guided.rolePlays[id],
      lesson: guided.lessons[id],
      lines: [...(lines.get(id) ?? [])],
      ...(levels.get(id) ? { level: levels.get(id) } : {}),
      playable: playablePool({ kind: "scene", id }, data).length >= CHALLENGE_SIZE,
      canTest: testable(data.pool.sittingPool({ kind: "scene", id })),
    },
  ]));
}
