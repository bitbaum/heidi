import { CourseRowLink } from "../_components/course/course-row-link";
import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData } from "@/lib/course/request";
import { PLANNED_LANGUAGES, SWISS_LANGUAGES, isMappedLanguageId, isPlannedLanguage, type PlannedLanguageId } from "@/lib/config/languages";
import { Shell } from "../_components/shell/page-shell";
import { Scene, SCENE_ACTION, leadParts } from "../_components/shared/scene";
import { RowLink, RowList } from "../_components/shared/rows";
import { LanguageStatusMark } from "../_components/languages/language-status";
import { LanguageMap } from "../_components/dialect/language-map";
import { NotifyForm } from "../_components/languages/notify-form";

/**
 * The row for the other dialects of the taught language: planned, and of the
 * same language tag as the one available. Derived, so no id is spelled here.
 */
const TAUGHT = SWISS_LANGUAGES.find((l) => l.status === "available");
const OTHER_DIALECTS = SWISS_LANGUAGES.find((l) => l.status === "planned" && l.tag === TAUGHT?.tag)?.id;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "languages", { title: dict.languages.title, description: dict.languages.lead });
}

/**
 * The languages of Switzerland, and what Heidi can honestly say about each.
 *
 * WHAT THIS PAGE MAY CLAIM is decided in `lib/config/languages.ts`: one
 * language is available, the others are planned, and "planned" carries no
 * date. The page adds one thing a reader can DO about a planned language —
 * leave an address to be told — and says what that list is for and what it is
 * not.
 *
 * `?want=fr` preselects the form, so a language's «Sag mir Bescheid» is a
 * plain link that works without JavaScript.
 */
export default async function LanguagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.languages;
  const [leadFirst, leadRest] = leadParts(t.lead);
  const first = SWISS_LANGUAGES.find((language) => language.status === "available");
  // The course this visitor is in, marked in the list: the page named seven languages and not the one being learned.
  const current = (await pageCourseData()).course.id;
  const want = (await searchParams).want;
  const initial: PlannedLanguageId = isPlannedLanguage(want) ? want : PLANNED_LANGUAGES[0].id;
  /**
   * Where a row leads. A language with a region on the map opens its own
   * page (which carries the same sign-up); the other Swiss German dialects
   * open the dialects area, where each has one; the rest take a wish here.
   */
  const opens = (id: string) => isMappedLanguageId(id) || id === OTHER_DIALECTS;
  const rowHref = (language: (typeof SWISS_LANGUAGES)[number]) =>
    language.status === "available" && "start" in language
      ? href(locale, language.start)
      : isMappedLanguageId(language.id)
        ? `${href(locale, "languages")}/${language.id}`
        : language.id === OTHER_DIALECTS
          ? href(locale, "dialect")
          : `${href(locale, "languages")}?want=${language.id}#notify`;
  const names = Object.fromEntries(PLANNED_LANGUAGES.map((l) => [l.id, t.items[l.id].name])) as Record<PlannedLanguageId, string>;

  return (
    <>
      {/* Its own place: the lake at Sils, in the one canton with three of the
          country's languages. The tagline is the headline; the one thing to
          do today is to start with the language that exists. */}
      <Scene
        light="silsDay"
        dark="silsDusk"
        photos={dict.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        kicker={t.title}
        title={t.tagline}
        lead={leadFirst}
        position="35% 50%"
      >
        {first && (
          <Link href={href(locale, first.start)} className={SCENE_ACTION}>
            {t.start}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </Scene>
    <Shell>
      {leadRest && <p className="mb-0 max-w-measure pt-12 text-lead leading-relaxed text-fg-secondary sm:pt-16">{leadRest}</p>}

      <div className="mt-10 max-w-4xl">
        <LanguageMap locale={locale} t={dict.dialects.map} list={false} />
      </div>

      {/* Rows: the name in its own language, what it is called here, where it
          stands. The one that exists opens; the others take a wish. */}
      <RowList className="reveal mb-14 mt-10 sm:mb-20">
        {SWISS_LANGUAGES.map((language) => {
          const item = t.items[language.id];
          const available = language.status === "available";
          const body = (
            <>
              {item.name !== language.endonym && <span className="block text-sm text-fg-muted">{item.name}</span>}
              <span className="mt-1 block">{item.body}</span>
            </>
          );
          const meta = (
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <LanguageStatusMark status={language.status} t={t.status} />
              <span>{available ? t.start : opens(language.id) ? t.more : t.notify}</span>
              {"course" in language && language.course === current && <span data-course-current>{dict.settings.course.choose}</span>}
            </span>
          );
          // An available language with a course of its own starts THAT course.
          if (available && "course" in language) {
            return <CourseRowLink key={language.id} course={language.course} href={rowHref(language)} lang={language.tag} title={language.endonym} body={body} meta={meta} />;
          }
          return <RowLink key={language.id} href={rowHref(language)} lang={language.tag} title={language.endonym} body={body} meta={meta} />;
        })}
      </RowList>

      <section id="notify" aria-labelledby="notify-heading" className="reveal scroll-mt-anchor border-t border-border-subtle py-14 sm:py-20">
        <div className="grid grid-cols-safe gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div className="min-w-0">
            <h2 id="notify-heading" className="subhead">
              {t.form.title}
            </h2>
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{t.form.lead}</p>
            <p className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{t.honest}</p>
            <p className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{t.builtBy}</p>
          </div>
          {/* Keyed by the wish, so following another card's link resets it. */}
          <NotifyForm key={initial} t={t.form} names={names} locale={locale} initial={initial} privacyHref={href(locale, "privacy")} />
        </div>
      </section>
    </Shell>
    </>
  );
}
