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
      <p className="mt-8 text-sm">
        <Link href={vocab} className="text-link underline underline-offset-4 hover:text-accent">← {t.back}</Link>
      </p>
      <PageHeader title={fill(t.title, { area: area.endonym })} lead={covered ? fill(t.lead, { n: String(rows.length), area: area.endonym }) : undefined} />
      <DialectSwitch locale={locale} current={id} title={t.switchTitle} />
      {!covered ? (
        <p className="mt-8 max-w-measure text-base leading-relaxed text-fg-secondary" data-dialect-words-none>{g.notInAtlas}</p>
      ) : (
        <table className="mt-8 w-full border-collapse text-base" data-dialect-words>
          <thead>
            <tr className="border-b border-border-strong text-left text-sm text-fg-muted">
              <th scope="col" className="py-2 pr-3 font-normal">{t.meaning}</th>
              <th scope="col" className="py-2 pr-3 font-normal" lang={DISPLAY.tag}>{area.endonym}</th>
              <th scope="col" className="py-2 font-normal" lang={DISPLAY.tag}>{ref?.endonym}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.map} className="border-b border-border-subtle align-top">
                <th scope="row" lang={DISPLAY.bridgeTag} className="py-2 pr-3 text-left text-sm font-normal text-fg-secondary">
                  {row.meaning}
                  <span className="block font-mono text-caption text-fg-muted">SDS {row.map}</span>
                </th>
                <td className="py-2 pr-3">
                  {row.forms ? (
                    <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                      {row.forms.map((f) => (
                        <li key={f.form}>
                          <span lang={DISPLAY.tag} className="font-medium text-dialect">{headline(f.form)}</span>{" "}
                          <span className="whitespace-nowrap font-mono text-caption text-fg-muted">{f.percent} %</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-sm text-fg-muted">{g.unknown}</span>
                  )}
                </td>
                <td className="py-2 text-sm">
                  {row.reference ? <span lang={DISPLAY.tag} className="text-fg-secondary">{headline(row.reference[0]!.form)}</span> : <span className="text-fg-muted">{g.unknown}</span>}
                  {row.course && (
                    <span className="block">
                      <span className="text-fg-muted">{t.inHeidi}: </span>
                      <Link href={`${vocab}/${wordPath(row.course)}`} lang={DISPLAY.tag} prefetch={false} className="text-link underline underline-offset-4 hover:text-accent">{row.course}</Link>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
