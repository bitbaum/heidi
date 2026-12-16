import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { activeGuided } from "@/lib/variety/guided";
import { DISPLAY } from "@/lib/variety/display";
import { sceneById } from "@/lib/situations/display";
import { runScene } from "@/lib/domain/situations/scenes";
import { sittingPool } from "@/lib/domain/practice/pool";
import { itemsFor } from "@/lib/domain/practice/mode";
import { glossedOnly } from "@/lib/domain/practice/glossed";
import { learnerLanguage } from "@/lib/domain/meaning/meaning";
import { glossaryOf } from "@/lib/variety/gloss";
import { glossLocales, loadGlosses } from "@/lib/variety/packs/glosses";
import { readingFor } from "@/lib/domain/lessons/published";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { exerciseWords } from "../../../_components/exercises/words-of";
import { LessonFlow, type LessonPath } from "../../../_components/lessons/lesson-flow";
import { SceneReading } from "../../../_components/lessons/scene-reading";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";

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
export default async function LessonPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const scene = sceneById(id);
  const run = runScene(id);
  const titles = dict.situations.scenes as Record<string, { title: string; scene?: string } | undefined>;
  const paths = activeGuided().paths.filter((p) => p.course === ACTIVE_COURSE.id && p.lessons.includes(id));
  if (!scene || !run || paths.length === 0) notFound();

  const language = learnerLanguage(locale, glossLocales(ACTIVE_COURSE.id));
  const glosses = language ? await loadGlosses(ACTIVE_COURSE.id, language).catch(() => null) : null;
  const glossary = glosses ? glossaryOf(glosses) : null;
  const poolOf = (scene: string): PracticeItem[] => glossedOnly(itemsFor(sittingPool({ kind: "scene", id: scene }), "mixed", "test"), glossary);

  const lessonPaths: LessonPath[] = paths.map((p) => {
    const at = p.lessons.indexOf(id);
    const before = at > 0 ? p.lessons[at - 1]! : undefined;
    return {
      id: p.id,
      lessons: p.lessons.map((lesson) => ({ id: lesson, title: titles[lesson]?.title ?? lesson })),
      before: before ? poolOf(before) : [],
    };
  });
  const title = titles[id]?.title ?? id;

  return (
    <Shell>
      <PageHeader eyebrow={dict.lesson.kicker} title={title} lead={titles[id]?.scene} />
      <LessonFlow
        lesson={id}
        paths={lessonPaths}
        pool={poolOf(id)}
        reading={<SceneReading points={readingFor(id)} tag={DISPLAY.tag} bridgeTag={DISPLAY.bridgeTag} />}
        runHref={href(locale, `situations/${id}/run`)}
        lessonHref={(href(locale, "situations") + "/{id}/lesson")}
        t={dict.lesson}
        words={exerciseWords(dict, locale)}
      />
    </Shell>
  );
}
