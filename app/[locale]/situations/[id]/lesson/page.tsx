import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { courseRunScene } from "@/lib/course/data";
import { itemsFor } from "@/lib/domain/practice/mode";
import { glossedOnly } from "@/lib/domain/practice/glossed";
import { learnerLanguage } from "@/lib/domain/meaning/meaning";
import { glossaryOf } from "@/lib/variety/gloss";
import { nearMissTablesFor } from "@/lib/variety/packs/near-miss-tables";
import { glossLocales, loadGlosses } from "@/lib/variety/packs/glosses";
import { readingOf } from "@/lib/domain/lessons/reading";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { exerciseWords } from "../../../_components/exercises/words-of";
import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { playablePool } from "@/lib/domain/play/subject";
import { textIn } from "@/lib/i18n/hand-written";
import { unwrittenIn } from "@/lib/course/read-in";
import { sceneFormHref } from "../../../_components/situations/scene-flow";
import { LessonFlow, type LessonPath } from "../../../_components/lessons/lesson-flow";
import { CourseNote } from "../../../_components/course/course-note";
import { glossesIn } from "@/lib/domain/meaning/seed";
import { GlossSeed } from "../../../_components/shared/meaning";
import { SceneReading } from "../../../_components/lessons/scene-reading";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  const title = (dict.situations.scenes as Record<string, { title: string } | undefined>)[id]?.title ?? id;
  return pageMetadata(raw, null, { title: `${dict.lesson.kicker}: ${title}`, noindex: true });
}

/**
 * ONE LESSON OF A GUIDED PATH (`lib/domain/lessons/lesson.ts`): warm-up,
 * reading, the situation's run, a test. The page hands over data only — the
 * question pools, the reading, the paths this situation is a lesson of — and
 * `LessonFlow` runs the steps in the browser, where the learner's record is.
 * Nothing here is specific to care, to Zurich or to a path: a lesson of any
 * course is this page with another situation.
 */
export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw, id } = await params;
  // Back from practising the situation (`?step=test`): the lesson opens at its test.
  const entry = (await searchParams).step === "test" ? "test" : "start";
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  // The request's course (A06): its scene, its run, its guided paths.
  const data = await pageCourseData();
  const course = data.course;
  const scene = data.scenes.find((s) => s.id === id);
  const run = courseRunScene(data, id);
  const titles = dict.situations.scenes as Record<string, { title: string; scene?: string } | undefined>;
  const paths = data.guided.paths.filter((p) => p.course === course.id && p.lessons.includes(id));
  if (!scene || !run) notFound();

  const language = learnerLanguage(locale, glossLocales(course.id));
  const glosses = language ? await loadGlosses(course.id, language).catch(() => null) : null;
  const glossary = glosses ? glossaryOf(glosses) : null;
  const poolOf = (scene: string): PracticeItem[] => glossedOnly(itemsFor(data.pool.sittingPool({ kind: "scene", id: scene }), "mixed", "test"), glossary, nearMissTablesFor(language));

  const lessonPaths: LessonPath[] = paths.map((p) => {
    const at = p.lessons.indexOf(id);
    const before = at > 0 ? p.lessons[at - 1]! : undefined;
    return {
      id: p.id,
      title: textIn(p.title, locale, unwrittenIn(course.id, locale)).text,
      lessons: p.lessons.map((lesson) => ({ id: lesson, title: titles[lesson]?.title ?? lesson })),
      before: before ? poolOf(before) : [],
    };
  });
  const title = titles[id]?.title ?? id;
  // A situation on no path of the course is still a lesson: of a path somebody made, or by itself.
  if (lessonPaths.length === 0) lessonPaths.push({ id: "alone", title, lessons: [{ id, title }], before: [] });
  const pool = poolOf(id);
  const points = readingOf(run, data.bank.asked, data.pack.vocabulary ?? []);

  return (
    <GlossSeed glosses={glossary && glossesIn([pool, points, lessonPaths], glossary)}>
    <LessonFlow
      lesson={id}
      header={{ eyebrow: dict.lesson.kicker, title, lead: titles[id]?.scene }}
      paths={lessonPaths}
      titles={Object.fromEntries(data.scenes.map((s) => [s.id, titles[s.id]?.title ?? s.id]))}
      pool={pool}
      reading={<SceneReading points={points} tag={data.display.tag} bridgeTag={data.display.bridgeTag} voiceT={dict.voice} />}
      note={<CourseNote locale={locale} course={course.id} t={dict.settings.course} className="mb-6" />}
      runHref={href(locale, `situations/${id}/run`)}
      lessonHref={(href(locale, "situations") + "/{id}/lesson")}
      pathHref={`${href(locale, "practice")}#guided-path`}
      entry={entry}
      after={{
        rolePlay: id in data.guided.rolePlays ? { href: sceneFormHref(locale, id, "talk"), label: dict.prepare.rolePlay } : undefined,
        challenge: playablePool({ kind: "scene", id }, data).length >= CHALLENGE_SIZE ? { href: `${href(locale, "play/new")}?subject=${encodeURIComponent(`scene:${id}`)}`, label: dict.session.challenge } : undefined,
        finish: dict.session.finish,
        choosePath: dict.learning.path.view,
      }}
      t={dict.lesson}
      sessionT={dict.session}
      words={exerciseWords(dict, locale)}
    />
    </GlossSeed>
  );
}
