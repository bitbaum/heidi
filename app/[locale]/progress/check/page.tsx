import type { Metadata } from "next";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { drawProbe } from "@/lib/domain/mastery/retention";
import { learnerLanguage } from "@/lib/domain/meaning/meaning";
import { glossedOnly } from "@/lib/domain/practice/glossed";
import { itemsFor } from "@/lib/domain/practice/mode";
import { sittingPool } from "@/lib/domain/practice/pool";
import { parseScope, subjectsIn } from "@/lib/domain/practice/scope";
import { glossaryOf } from "@/lib/variety/gloss";
import { nearMissTablesFor } from "@/lib/variety/packs/near-miss-tables";
import { glossLocales, loadGlosses } from "@/lib/variety/packs/glosses";
import { PageHeader, Shell } from "../../_components/shell/page-shell";
import { exerciseWords } from "../../_components/exercises/words-of";
import { RetentionCheck } from "../../_components/knowledge/retention-check";
import { GlossSeed, MeaningGate } from "../../_components/shared/meaning";
import { glossesIn } from "@/lib/domain/meaning/seed";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = (await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE)).learning.retention;
  return pageMetadata(raw, null, { title: t.checkTitle, description: t.lead, noindex: true });
}

/**
 * The delayed retention check (G04), opened from «Was du kannst» with the
 * subjects that have rested a week or more (`?subjects=`, longest-unseen
 * first: the browser knows them, the server does not). Only what a test may
 * ask, one question per subject (`drawProbe`); with glosses, only questions
 * whose meanings are glossed, as in a sitting.
 */
export default async function RetentionCheckPage({ params, searchParams }: Props) {
  const course = await pageCourseData();
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.learning.retention;
  const scope = parseScope(await searchParams);
  const rested = scope.kind === "subjects" ? subjectsIn(scope.id) : [];

  const language = learnerLanguage(locale, glossLocales(course.course.id));
  const glosses = language ? await loadGlosses(course.course.id, language).catch(() => null) : null;
  const glossary = glosses ? glossaryOf(glosses) : null;
  const pool = rested.length > 0 ? glossedOnly(itemsFor(sittingPool(scope), "mixed", "test"), glossary, nearMissTablesFor(language)) : [];
  const items = drawProbe(pool, rested);

  return (
    <Shell>
      <PageHeader title={t.checkTitle} lead={t.lead} />
      <div className="max-w-2xl pb-12">
        <GlossSeed glosses={glossary && glossesIn(items, glossary)}>
        <MeaningGate t={dict.meaning}>
          <RetentionCheck items={items} words={exerciseWords(dict, locale)} t={t} backHref={href(locale, "progress")} />
        </MeaningGate>
        </GlossSeed>
      </div>
    </Shell>
  );
}
