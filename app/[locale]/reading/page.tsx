import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { fill } from "@/lib/i18n/fill";
import { formatDate } from "@/lib/i18n/dates";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { ReadingList } from "../_components/reading/reading-list";
import { Written } from "../_components/reading/written";
import { feedRows, shelfRows } from "../_components/reading/reading-kit";
import { hasArticles } from "@/lib/domain/reading/retold-course";
import { ForYou } from "../_components/reading/for-you";
import { Scene, SCENE_ACTION, leadParts } from "../_components/shared/scene";
import { Shell } from "../_components/shell/page-shell";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { readingPhotos } from "@/lib/config/photos";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "reading", { title: dict.reading.title, description: dict.reading.lead });
}

/**
 * Reading and comprehension — the shelf.
 *
 * THE PROMISE THIS PAGE MAKES is in its second sentence: nothing here mixes
 * the standard language into the dialect, or one dialect into another, and a
 * word is spelled one way. Zurich German is rarely written and never
 * officially, so that promise cannot rest on a reviewer who is not there. It
 * rests on the purity gate (`lib/variety/purity.ts`) that every text has passed
 * and on saying, once and plainly, what the gate cannot do: nobody who
 * speaks the dialect has read these texts for Heidi.
 *
 * Under the opener: that paragraph, the texts easiest first — each with where
 * it comes from, its length and where this reader stands with it — and what
 * became of the sourced pages that were read.
 */
export default async function ReadingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const course = await pageCourseData();
  const HARVEST = course.reading.harvest;
  const t = dict.reading;
  const [first, rest] = leadParts(t.lead);
  const photo = readingPhotos(course.course.id);
  const count = (n: number) => new Intl.NumberFormat(LOCALE_TAGS[locale]).format(n);

  return (
    <>
      <Scene size="band"
        light={photo.light}
        dark={photo.dark}
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        kicker={dict.nav.reading}
        title={t.title}
        lead={first}
        position={photo.position}
        night={photo.night}
      >
        <a href={course.reading.shelf.length > 0 ? "#list" : "#for-you"} className={SCENE_ACTION}>
          {t.ending.toList}
          <span aria-hidden="true">↓</span>
        </a>
      </Scene>
      <Shell>
        <div className="max-w-measure pt-12 sm:pt-16">
          {rest && course.reading.shelf.length > 0 && <p className="mb-0 font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">{rest}</p>}
          <p className="mb-0 mt-5 text-lead leading-relaxed text-fg-secondary">{t.note}</p>
        </div>
        <section id="for-you" aria-labelledby="reading-for-you" className="scroll-mt-anchor pt-12 sm:pt-16">
          <h2 id="reading-for-you" className="kicker mb-3 font-normal">
            {t.forYou.title}
          </h2>
          <ForYou rows={feedRows(locale, course)} retold={hasArticles(course)} base={href(locale, "reading")} setupHref={href(locale, "profile")} t={t} options={dict.profile.interests.options} />
        </section>
        {/* A course whose texts all wait off the shelf (`shelfOf`) has no list, not an empty heading. */}
        {course.reading.shelf.length > 0 && (
          <section id="list" aria-labelledby="reading-list" className="scroll-mt-anchor pt-12 sm:pt-16">
            <h2 id="reading-list" className="kicker mb-3 font-normal">
              {t.listTitle}
            </h2>
            <ReadingList rows={shelfRows(locale, course)} base={href(locale, "reading")} t={t} more={dict.vocabulary.showMore} />
          </section>
        )}
        <section id="written" aria-labelledby="reading-written" className="scroll-mt-anchor pt-12 sm:pt-16">
          <h2 id="reading-written" className="kicker mb-3 font-normal">
            {t.written.title}
          </h2>
          <Written t={t.written} options={dict.profile.interests.options} locale={locale} />
        </section>
        {HARVEST && (
          <section aria-labelledby="reading-gate" className="max-w-measure pb-8 pt-12 sm:pt-16">
            <h2 id="reading-gate" className="kicker mb-3 font-normal">
              {t.gate.title}
            </h2>
            <p className="mb-0 text-base leading-relaxed text-fg-secondary">
              {fill(t.gate.harvest, {
                date: formatDate(HARVEST.date, locale, "long"),
                pages: count(HARVEST.pagesMarked),
                read: count(HARVEST.pagesRead),
                sentences: count(HARVEST.sentences),
                clean: count(HARVEST.sentencesClean),
                spelling: count(HARVEST.refused.spelling ?? 0),
                standard: count(HARVEST.refused.standard ?? 0),
                dialect: count(HARVEST.refused.dialect ?? 0),
              })}
            </p>
          </section>
        )}
      </Shell>
    </>
  );
}
