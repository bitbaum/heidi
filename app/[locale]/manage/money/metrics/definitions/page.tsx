import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { Frame } from "../../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * Every figure the metrics kit computes: how, and where it departs from
 * common usage (`@bitbaum/adminkit/metrics, catalog.ts` DEPARTURES), with the dated
 * changes. Printable; the same text closes every pack. Admins only.
 */
export default async function DefinitionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const w = operatorWords(locale).money;
  return (
    <Frame locale={locale} current="money" lead={w.definitionsBody}>
      {async () => {
        const { Definitions } = await import("@bitbaum/adminkit/metrics/react");
        const { boardWords, packWords } = await import("@/lib/i18n/dictionaries/metrics-board");
        const lang = wordsLocale(locale);
        return (
          <div className="mk-pack [&_:is(td,th)]:border-t [&_:is(td,th)]:border-border-subtle [&_:is(td,th)]:py-3 [&_:is(td,th)]:pr-4 [&_:is(td,th)]:text-left [&_:is(td,th)]:align-top">
            <Definitions w={boardWords(lang)} p={packWords(lang)} />
          </div>
        );
      }}
    </Frame>
  );
}
