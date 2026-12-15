import type { Metadata } from "next";
import Link from "next/link";
import { ApartSection, GuessSection } from "../_components/dialect/dialect-apart";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { DISPLAY } from "@/lib/variety/display";
import { LISTENING_SOURCES } from "@/lib/listening/sources";
import { ACCESSED, CELLS, DIALECTS, ITEMS, PROFILE_SOURCES, REFERENCE, isClue, registerSources } from "@/lib/dialects/register";
import { CLUES, recogniseRows } from "@/lib/dialects/compare";
import { mapSources } from "@/lib/geo/language-areas";
import type { SourceId } from "@/lib/research/sources";
import { formatDate } from "@/lib/i18n/dates";
import { pageMetadata } from "@/lib/config/seo";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { SectionNav, SectionNavLayout } from "../_components/shared/section-nav";
import { SourceList } from "../_components/shared/source-list";
import { DialectReader } from "../_components/dialect/dialect-reader";
import { LanguageMap, MapAreaList } from "../_components/dialect/language-map";
import { DialectProfile } from "../_components/dialect/dialect-profile";
import { DialectCompare } from "../_components/dialect/dialect-compare";
import { DialectWhich } from "../_components/dialect/dialect-which";
import { AreaCards } from "../_components/dialect/area-cards";
import { lessonHrefs } from "../_components/dialect/lesson-hrefs";

/**
 * The essay this page hands its hardest question to. A constant with a test
 * behind it rather than a string in the JSX: a slug typed inline is a 404 the
 * day somebody renames the piece.
 */
const WHY_MANY = "warum-die-schweiz-ihre-mundarten-behalten-hat";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "dialect", { title: dict.dialects.title, description: dict.dialect.lead });
}

const SECTION = "border-t border-border-subtle pt-10 scroll-mt-anchor";

/**
 * The languages and dialects of Switzerland: the opener of the area.
 *
 * THE MAP FIRST, because it is what a reader came for and what they can DO
 * something with: every area is a link to its page, French, Italian and
 * Romansh included. Under it, in the order a learner needs them: three facts
 * about Swiss German, the dialects they will actually meet (where, how to
 * recognise one by ear, what that means for following it), the same words
 * side by side, a helper that narrows down what they heard, the message
 * reader, why the course teaches one dialect, and every area by branch.
 *
 * Every form on this page is a cell of ONE register with its source
 * (`lib/dialects/register.ts`); a cell nobody could read safely says so.
 */
export default async function DialectPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.dialect;
  const T = dict.dialects;

  const nameOf = (id: string) => DISPLAY.areas.find((a) => a.id === id)?.endonym ?? id;
  const dialects = DIALECTS.map((id) => ({ id, name: nameOf(id) }));
  const areaHref = (id: string) => `${href(locale, "dialect")}/${id}`;
  const lessons = lessonHrefs(locale);
  const sources = [...new Set<SourceId>([...registerSources(), ...DIALECTS.flatMap((id) => PROFILE_SOURCES[id] ?? []), ...mapSources()])];
  const second = DIALECTS.find((id) => id !== REFERENCE) ?? REFERENCE;

  return (
    <Shell>
      {/* The map beside the title from lg, so a 1280×900 screen opens on it;
          its rows a thumb can hit come right after. */}
      <PageHeader title={T.title} lead={T.lead} asideId="map" aside={<LanguageMap locale={locale} t={T.map} list={false} />} />

      <section aria-label={T.map.label} className="pb-14">
        <MapAreaList locale={locale} t={T.map} />
      </section>

      <SectionNavLayout
        nav={
          <SectionNav
            label={dict.nav.contents}
            sections={[
              { id: "map", label: T.nav.map },
              { id: "areas", label: T.nav.areas },
              { id: "compare", label: T.nav.compare },
              { id: "hear", label: T.nav.hear },
              { id: "reader", label: T.nav.reader },
              { id: "all", label: T.nav.all },
            ]}
          />
        }
      >
        <div className="min-w-0">
          <section aria-labelledby="facts" className={SECTION}>
            <h2 id="facts" className="subhead">
              {T.factsTitle}
            </h2>
            <div className="mt-6 grid grid-cols-safe gap-8 xl:grid-cols-3">
              {[
                { title: t.spokenTitle, body: t.spokenBody },
                { title: t.noStandardTitle, body: t.noStandardBody },
                { title: t.notOneTitle, body: t.notOneBody },
              ].map((fact) => (
                <div key={fact.title} className="min-w-0">
                  <h3 className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{fact.title}</h3>
                  <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{fact.body}</p>
                </div>
              ))}
            </div>
          </section>

          <GuessSection t={t.grid} className={`mt-14 ${SECTION}`} />
          <ApartSection locale={locale} t={t.grid} className={`mt-14 ${SECTION}`} />

          <section id="areas" aria-labelledby="areas-heading" className={`mt-14 ${SECTION}`}>
            <p className="kicker mb-0">{T.areasKicker}</p>
            <h2 id="areas-heading" className="subhead mt-2">
              {T.areasTitle}
            </h2>
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{T.areasLead}</p>
            <div className="mt-8 flex flex-col divide-y divide-border-subtle">
              {DIALECTS.map((id) => {
                const heard = LISTENING_SOURCES.filter((s) => s.area === id).length;
                return (
                  <div key={id} className="py-8 first:pt-0">
                    <DialectProfile
                      name={nameOf(id)}
                      nameHref={areaHref(id)}
                      words={T.areas[id as keyof typeof T.areas]}
                      forms={recogniseRows(id)}
                      tag={DISPLAY.tag}
                      taught={id === REFERENCE}
                      t={T}
                      links={
                        <>
                          <Link href={areaHref(id)} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
                            {fill(T.more, { area: nameOf(id) })} →
                          </Link>
                          {heard > 0 && (
                            <Link href={`${areaHref(id)}#hear`} className="inline-flex min-h-11 items-center gap-2 text-sm text-link underline underline-offset-4 hover:text-accent">
                              {T.listen}
                              <span className="font-mono text-caption text-fg-muted no-underline">{heard}</span>
                            </Link>
                          )}
                        </>
                      }
                    />
                  </div>
                );
              })}
            </div>
          </section>

          <section id="compare" aria-labelledby="compare-heading" className={`mt-14 ${SECTION}`}>
            <p className="kicker mb-0">{T.compareKicker}</p>
            <h2 id="compare-heading" className="subhead mt-2">
              {T.compareTitle}
            </h2>
            <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{T.compareLead}</p>
            <DialectCompare cells={CELLS} items={ITEMS} dialects={dialects} initial={[REFERENCE, second]} tag={DISPLAY.tag} lessons={lessons} t={T} />
          </section>

          <section id="hear" aria-labelledby="hear-heading" className={`mt-14 ${SECTION}`}>
            <p className="kicker mb-0">{T.hearKicker}</p>
            <h2 id="hear-heading" className="subhead mt-2">
              {T.hearTitle}
            </h2>
            <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{T.hearLead}</p>
            <DialectWhich clues={CLUES} items={ITEMS.filter(isClue)} dialects={dialects} reference={REFERENCE} tag={DISPLAY.tag} t={T} />
            <p className="mb-0 mt-8 max-w-measure text-sm leading-relaxed text-fg-muted">
              {T.hearNoAudio}{" "}
              <Link href={href(locale, "listen")} className="whitespace-nowrap text-link underline underline-offset-4 hover:text-accent">
                {T.hearListen} →
              </Link>
            </p>
          </section>

          {/* A message arrived: where is it from, and what does it say. */}
          <section id="reader" aria-labelledby="reader-heading" className={`mt-14 ${SECTION}`}>
            <h2 id="reader-heading" className="subhead">
              {t.reader.title}
            </h2>
            <p className="mb-6 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{t.reader.lead}</p>
            <DialectReader t={t.reader} locale={locale} />
          </section>

          <section aria-labelledby="course" className={`mt-14 ${SECTION}`}>
            <p className="kicker mb-0">{T.courseKicker}</p>
            <h2 id="course" className="subhead mt-2">
              {T.courseTitle}
            </h2>
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{T.courseBody}</p>
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{T.courseMixed}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href={href(locale, "practice")} className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90">
                {T.courseAction} →
              </Link>
              <Link href={`${href(locale, "essays")}/${WHY_MANY}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                {t.whyManyTitle} {t.whyManyLink} →
              </Link>
            </div>
          </section>

          <section id="all" aria-labelledby="all-heading" className={`mt-14 ${SECTION}`}>
            <h2 id="all-heading" className="subhead">
              {T.allTitle}
            </h2>
            <p className="mb-8 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{t.groupsLead}</p>
            <AreaCards locale={locale} t={t} mine={dict.profile.dialect.mine} />
          </section>

          <SourceList locale={locale} title={t.sourcesTitle} ids={sources} className="mt-14 border-t border-border-subtle pt-8" />
          <p className="mb-0 mt-4 text-sm text-fg-muted">{fill(T.sourcesNote, { date: formatDate(ACCESSED, locale) })}</p>
        </div>
      </SectionNavLayout>
    </Shell>
  );
}
