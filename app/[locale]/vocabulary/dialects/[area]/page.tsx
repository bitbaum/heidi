import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { pageMetadata } from "@/lib/config/seo";
import { SOURCES, type SourceId } from "@/lib/research/sources";
import { DISPLAY } from "@/lib/variety/display";
import { GRID } from "@/lib/dialects/grid-active";
import { headline } from "@/lib/dialects/grid";
import { atlasCovers, dialectWords } from "@/lib/dialects/by-area";
import { wordPath } from "@/lib/domain/practice/slug";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { DialectSwitch } from "../../../_components/vocabulary/dialect-switch";
import { LexiconWords } from "../../../_components/vocabulary/lexicon-words";
import { NotRight } from "../../../_components/review/not-right";

export function generateStaticParams() {
  if (!GRID) return [];
  return LOCALES.flatMap((locale) => DISPLAY.areas.filter((a) => a.id !== GRID!.atlas.reference).map((a) => ({ locale, area: a.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; area: string }> }): Promise<Metadata> {
  const { locale: raw, area: id } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  const area = DISPLAY.areas.find((a) => a.id === id);
  return pageMetadata(raw, `vocabulary/dialects/${id}`, { title: fill(dict.vocabulary.dialects.title, { area: area?.endonym ?? id }), description: dict.vocabulary.dialects.switchLead });
}

/**
 * Wortschatz in one dialect: the atlas's words as this area says them,
 * beside the course's own area (`lib/dialects/by-area.ts`). Every form is the
 * atlas's own label and share; nothing is written by hand.
 */
export default async function DialectWordsPage({ params }: { params: Promise<{ locale: string; area: string }> }) {
  const { locale: raw, area: id } = await params;
  if (!GRID) notFound();
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const area = DISPLAY.areas.find((a) => a.id === id);
  if (!area || id === GRID.atlas.reference) notFound();
  const dict = getDictionary(locale);
  const t = dict.vocabulary.dialects;
  const g = dict.dialect.grid;
  const ref = DISPLAY.areas.find((a) => a.id === GRID!.atlas.reference);
  const covered = atlasCovers(GRID, id);
  const rows = covered ? dialectWords(GRID, id) : [];
  const cite = SOURCES[GRID.atlas.source as SourceId];
  const vocab = href(locale, "vocabulary");

  return (
    <Shell>
      <p className="mt-8 text-sm" data-page-back>
        <Link href={vocab} className="text-link underline underline-offset-4 hover:text-accent">← {t.back}</Link>
      </p>
      <PageHeader title={fill(t.title, { area: area.endonym })} lead={covered ? fill(t.lead, { n: String(rows.length), area: area.endonym }) : undefined} />
      <DialectSwitch locale={locale} current={id} title={t.switchLabel} />
      {!covered ? (
        <>
          {/* Not in the Swiss atlas: its own sources, from the shared word list. */}
          <LexiconWords area={id} t={t} notRightT={dict.notRight} whyHref={`${href(locale, "dialect")}/how-we-know`} />
          <p className="mt-8 max-w-measure text-sm leading-relaxed text-fg-muted" data-dialect-words-none>{g.notInAtlas}</p>
        </>
      ) : (
        <ul className="m-0 mt-8 flex list-none flex-col p-0" data-dialect-words>
          {rows.map((row) => (
            <li key={row.map} className="flex min-w-0 items-baseline justify-between gap-4 border-b border-border-subtle py-3">
              <div className="min-w-0">
                {/* The dialect's word first and large: it is what the page is for. */}
                {row.forms ? (
                  <p className="m-0 flex flex-wrap items-baseline gap-x-3">
                    {row.forms.map((f, i) => (
                      <span key={f.form} className="whitespace-nowrap">
                        <span lang={DISPLAY.tag} dir={DISPLAY.dir} className={i === 0 ? "font-heading text-xl font-semibold text-dialect" : "text-base font-medium text-dialect"}>{headline(f.form)}</span>{" "}
                        <span className="font-mono text-caption text-fg-muted">{f.percent} %</span>
                      </span>
                    ))}
                  </p>
                ) : (
                  <p className="m-0 text-sm text-fg-muted">{g.unknown}</p>
                )}
                <p className="m-0 mt-0.5 text-sm text-fg-muted">
                  {row.reference && (
                    <>
                      <span lang={DISPLAY.tag} dir={DISPLAY.dir}>{ref?.endonym}: {headline(row.reference[0]!.form)}</span>
                      {" · "}
                    </>
                  )}
                  {row.course && (
                    <>
                      {t.inHeidi}:{" "}
                      <Link href={`${vocab}/${wordPath(row.course)}`} lang={DISPLAY.tag} dir={DISPLAY.dir} prefetch={false} className="text-link underline underline-offset-4 hover:text-accent">{row.course}</Link>
                      {" · "}
                    </>
                  )}
                  <span className="font-mono text-caption">SDS {row.map}</span>
                </p>
                {row.forms && <NotRight target={{ kind: "atlas", key: `${row.map}:${id}` }} t={dict.notRight} whyHref={`${href(locale, "dialect")}/how-we-know`} />}
              </div>
              <p lang={DISPLAY.bridgeTag} className="m-0 shrink-0 text-right text-sm text-fg-secondary">{row.meaning}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 max-w-measure pb-16 text-sm text-fg-muted">
        {g.source}:{" "}
        <a href={cite.url} rel="noreferrer" className="text-link underline underline-offset-4 hover:text-accent">{cite.title}</a>
        {" · "}
        {g.atlasNote}
      </p>
    </Shell>
  );
}
