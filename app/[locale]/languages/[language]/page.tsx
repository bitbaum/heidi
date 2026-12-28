import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALES, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { LANGUAGE_FACTS, MAPPED_LANGUAGES, PLANNED_LANGUAGES, SWISS_LANGUAGES, isMappedLanguageId, isPlannedLanguage, type PlannedLanguageId } from "@/lib/config/languages";
import { MAP_SOURCES } from "@/lib/geo/language-areas";
import { Shell } from "../../_components/shell/page-shell";
import { SourceList } from "../../_components/shared/source-list";
import { AreaHeader } from "../../_components/dialect/area-header";
import { LanguageStatusMark } from "../../_components/languages/language-status";
import { CourseStartLink } from "../../_components/course/course-row-link";
import { NotifyForm } from "../../_components/languages/notify-form";

/** French, Italian and Romansh, in every interface language, at build time. */
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => MAPPED_LANGUAGES.map((language) => ({ locale, language })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; language: string }> }): Promise<Metadata> {
  const { locale: raw, language } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  if (!isMappedLanguageId(language)) return pageMetadata(raw, `languages/${language}`, { title: dict.languages.title, noindex: true });
  const item = dict.languages.items[language];
  return pageMetadata(raw, `languages/${language}`, { title: `${item.name} — ${dict.languages.title}`, description: item.body });
}

const H2 = "font-heading text-section font-semibold leading-tight tracking-display text-fg-primary";

/**
 * One national language Heidi does not teach yet, opened from the map.
 *
 * WHAT IT MAY SAY is fixed by `lib/config/languages.ts`: planned, and
 * nothing more — no date, no course content that does not exist. What it
 * CAN say is where the language is spoken and how many people speak it,
 * each figure counted by the BFS and cited, and the one thing a reader can
 * do about it today: leave an address, or start with what exists. The three
 * pages are one template, so they cannot drift into three promises.
 */
export default async function LanguagePage({ params }: { params: Promise<{ locale: string; language: string }> }) {
  const { locale: raw, language: id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  if (!isMappedLanguageId(id)) notFound();

  const dict = getDictionary(locale);
  const T = dict.dialects;
  const L = T.language;
  const words = dict.languages;
  const language = SWISS_LANGUAGES.find((l) => l.id === id)!;
  const facts = LANGUAGE_FACTS[id];
  const item = words.items[id];
  const num = (value: number) => new Intl.NumberFormat(LOCALE_TAGS[locale]).format(value);
  const names = Object.fromEntries(PLANNED_LANGUAGES.map((l) => [l.id, words.items[l.id].name])) as Record<PlannedLanguageId, string>;
  const start = SWISS_LANGUAGES.find((l) => l.status === "available");
  // The course of this language itself, once it is taught (French since 2026-12-24).
  const open = language.status === "available" && "course" in language && "start" in language ? { course: language.course, start: language.start } : null;
  const sources = [...new Set([...facts.sources, ...MAP_SOURCES])];

  return (
    <Shell>
      <AreaHeader
        locale={locale}
        back={{ href: href(locale, "dialect"), label: L.back }}
        kicker={T.map.kindLanguage}
        title={language.endonym}
        titleLang={language.tag}
        lead={item.body}
        facts={item.name !== language.endonym ? [item.name] : []}
        selected={id}
        map={T.map}
      >
        <LanguageStatusMark status={language.status} t={words.status} />
      </AreaHeader>

      <div className="grid grid-cols-safe gap-x-16 gap-y-12 pt-10 lg:grid-cols-2">
        <section aria-labelledby="where" className="min-w-0">
          <h2 id="where" className={H2}>
            {L.whereTitle}
          </h2>
          <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">
            {fill(L.factRegion, { communes: num(facts.communes), cantons: facts.cantons.join(" · ") })}
          </p>
          <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">
            {fill(L.extra[id], { idioms: (facts.idioms ?? []).join(", "), year: String(facts.standard?.year ?? ""), standard: facts.standard?.name ?? "" })}
          </p>
          {facts.idioms && (
            <ul lang={language.tag} className="mt-4 flex flex-wrap gap-2">
              {facts.idioms.map((name) => (
                <li key={name} className="rounded-control border border-border-subtle px-3 py-1 text-sm font-medium text-fg-primary">
                  {name}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="figures" className="min-w-0">
          <h2 id="figures" className={H2}>
            {L.factsTitle}
          </h2>
          <dl className="mt-4 grid grid-cols-safe gap-6 xs:grid-cols-2">
            {[
              { value: facts.main, text: L.factMain },
              { value: facts.regular, text: L.factRegular },
            ].map((fact) => (
              <div key={fact.text} className="min-w-0 border-t-2 border-fg-primary pt-3">
                <dt className="font-heading text-4xl font-semibold tracking-display text-fg-primary">{num(fact.value)} %</dt>
                <dd className="m-0 mt-2 text-sm leading-relaxed text-fg-secondary">{fill(fact.text, { share: num(fact.value) })}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-labelledby="today" className="mt-14 border-t border-border-subtle pt-10">
        <div className="grid grid-cols-safe gap-x-16 gap-y-8 lg:grid-cols-2">
          <div className="min-w-0">
            <h2 id="today" className={H2}>
              {L.todayTitle}
            </h2>
            {/* «There is nothing yet: no course …» is said only of a language that has none; it stood beside «Start now» for the open French course. */}
            {!open && <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{L.todayBody}</p>}
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{L.interface[id]}</p>
            {isLocale(id) && (
              <Link href={href(id, `languages/${id}`)} className="mt-3 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                {L.interfaceAction[id]} →
              </Link>
            )}
          </div>
          {/* A language that is taught starts its own course; one that is not points at what exists. */}
          {open ? (
            <div className="min-w-0">
              <h2 className={H2}>{language.endonym}</h2>
              <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{item.body}</p>
              <CourseStartLink course={open.course} href={href(locale, open.start)} className="mt-5 inline-flex min-h-12 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90">
                {words.start} →
              </CourseStartLink>
            </div>
          ) : (
          <div className="min-w-0">
            <h2 className={H2}>{L.startTitle}</h2>
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{L.startBody}</p>
            {start?.start && (
              <Link href={href(locale, start.start)} className="mt-5 inline-flex min-h-12 items-center rounded-control border border-border-strong px-6 font-medium text-fg-primary hover:bg-surface-raised">
                {L.startAction} →
              </Link>
            )}
          </div>
          )}
        </div>
      </section>

      {!open && (
      <section id="notify" aria-labelledby="planned" className="mt-14 scroll-mt-anchor border-t border-border-subtle pt-10">
        <div className="grid grid-cols-safe gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div className="min-w-0">
            <h2 id="planned" className={H2}>
              {L.plannedTitle}
            </h2>
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{L.plannedBody}</p>
            <p className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{words.honest}</p>
          </div>
          <NotifyForm t={words.form} names={names} locale={locale} initial={isPlannedLanguage(id) ? id : PLANNED_LANGUAGES[0].id} privacyHref={href(locale, "privacy")} />
        </div>
      </section>
      )}

      <SourceList locale={locale} title={dict.dialect.sourcesTitle} ids={sources} className="mt-14 border-t border-border-subtle pt-8" />
    </Shell>
  );
}
