import type { Metadata } from "next";
import { GlossSeed, MeaningGate } from "../../../_components/shared/meaning";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { courseRunScene } from "@/lib/course/data";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { textForScene } from "@/lib/domain/reading/text";
import { fill } from "@/lib/i18n/fill";
import { exerciseWords } from "../../../_components/exercises/words-of";
import { SituationRun } from "../../../_components/situations/run/situation-run";
import { situationKit } from "../../../_components/situations/situation-kit";
import { BACK_PARAM, closeTarget } from "@/lib/domain/practice/sitting";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import { sectorLocale } from "@/lib/config/sectors";
import { segmentOf } from "@/lib/course/ask";
import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { playablePool } from "@/lib/domain/play/subject";
import { learnerLanguage } from "@/lib/domain/meaning/meaning";
import { runSceneIn } from "@/lib/domain/situations/run-language";
import { glossaryOf } from "@/lib/variety/gloss";
import { nearMissTablesFor } from "@/lib/variety/packs/near-miss-tables";
import { glossLocales, loadGlosses } from "@/lib/variety/packs/glosses";
import { glossesIn } from "@/lib/domain/meaning/seed";
import { defaultCourseData } from "@/lib/course/data";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => defaultCourseData().runScenes.map((scene) => ({ locale, id: scene.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  const words = dict.situations.scenes[id as keyof typeof dict.situations.scenes];
  // A run, not a page: the situation's opener is the one to find.
  return pageMetadata(raw, `situations/${id}/run`, { title: words?.title ?? dict.situations.title, noindex: true });
}

/**
 * The guided run of one situation, on the session screen — no site header or
 * footer (`session/frame.tsx`). `/situations/<id>` is its opener and where
 * the close button goes.
 *
 * Only this scene travels to the browser: its lines and the questions the
 * practice engine already has about them (`runScene`), never the packs.
 */
export default async function SituationRunPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw, id } = await params;
  // Opened from the situation's lesson (`?lesson=1`): closing and the end go back to it.
  const query = await searchParams;
  const fromLesson = query.lesson === "1";
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  // Tried from a page for organisations: the end leads back to it, not on to the next part.
  const toOrganisations = !fromLesson && segmentOf(closeTarget(query[BACK_PARAM], "")) === "organisations";
  const dict = await pageDictionary(locale);
  // The request's course (A06): its run of this scene, or 404 where it has none.
  const data = await pageCourseData();
  const written = courseRunScene(data, id);
  if (!written || !(written.id in dict.situations.scenes)) notFound();
  const language = learnerLanguage(locale, glossLocales(data.course.id));
  const glosses = language ? await loadGlosses(data.course.id, language).catch(() => null) : null;
  const glossary = glosses ? glossaryOf(glosses) : null;
  const scene = runSceneIn(written, glossary, nearMissTablesFor(language));
  // The same moment as a text to read, when the shelf has it (`/reading`).
  const text = textForScene(data.reading.shelf, scene.id);
  // A round on the same situation's questions, when it has enough for one (G01).
  const playable = playablePool({ kind: "scene", id: scene.id }, data).length >= CHALLENGE_SIZE;

  return (
    <GlossSeed glosses={glossary && glossesIn(scene, glossary)}>
    <MeaningGate t={dict.meaning}>
    <SituationRun
      key={scene.id}
      scene={scene}
      kit={situationKit(locale, data)}
      words={exerciseWords(dict, locale)}
      sessionT={dict.session}
      speakingT={dict.speaking}
      closeHref={fromLesson ? `${href(locale, "situations")}/${scene.id}/lesson` : closeTarget(query[BACK_PARAM], `${href(locale, "situations")}/${scene.id}`)}
      backLabel={toOrganisations ? PILOT_WORDS[sectorLocale(locale)].backToPilot : undefined}
      lesson={fromLesson ? { href: `${href(locale, "situations")}/${scene.id}/lesson?step=test`, label: dict.lesson.toTest } : undefined}
      freshT={dict.learning.resume}
      play={
        playable
          ? { href: `${href(locale, "play/new")}?subject=${encodeURIComponent(`scene:${scene.id}`)}`, kicker: dict.play.title, body: dict.learning.play.afterRun }
          : undefined
      }
      reading={
        text && {
          href: `${href(locale, "reading")}/${text.id}`,
          kicker: dict.reading.handover.title,
          body: dict.reading.handover.body,
          facts: fill(dict.reading.facts, { words: String(text.words), minutes: String(text.minutes) }),
        }
      }
    />
    </MeaningGate>
    </GlossSeed>
  );
}
