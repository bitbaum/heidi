import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { PageHeader, Section, Shell } from "../../_components/shell/page-shell";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "dialect/how-we-know", { title: dict.howWeKnow.title, description: dict.howWeKnow.lead });
}

/**
 * Why dialect content can be wrong, how sure each part is, and how anybody
 * corrects it. Asked for by the owner on 2026-12-14: these are spoken
 * dialects with thin written evidence, and Heidi says so plainly, with the
 * numbers measured that day (`docs/product/dialect-writing-test-2026-12-14.md`),
 * instead of a general disclaimer. Every «Not right?» links here.
 */
export default async function HowWeKnowPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.howWeKnow;
  const parts: { id: string; title: string; lines: readonly string[] }[] = [
    { id: "sources", title: t.sourcesTitle, lines: t.sources },
    { id: "ai", title: t.aiTitle, lines: t.ai },
    { id: "you", title: t.youTitle, lines: t.you },
  ];
  return (
    <Shell>
      <p className="mt-8 text-sm" data-page-back>
        <Link href={href(locale, "dialect")} className="text-link underline underline-offset-4 hover:text-accent">← {dict.dialect.backToAll}</Link>
      </p>
      <PageHeader title={t.title} lead={t.lead} />
      {parts.map((part) => (
        <Section key={part.id} id={part.id} title={part.title} border="top">
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {part.lines.map((line) => (
              <li key={line} className="max-w-measure border-l-2 border-border-strong pl-4 text-base leading-relaxed text-fg-secondary">{line}</li>
            ))}
          </ul>
        </Section>
      ))}
      <div className="pb-16" />
    </Shell>
  );
}
