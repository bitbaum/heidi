import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALE_NAMES, isLocale, type Locale } from "@/lib/i18n/locales";
import { dbConfigured } from "@/lib/db";
import { run } from "@/lib/db/run";
import { answeredIn, interfaceSentences, nextRound, referenceLocale } from "@/lib/domain/review/interface";
import { InterfaceReview } from "../../_components/review/interface-review";
import { ViaNote } from "../../_components/review/via-note";
import { PageHeader, Shell } from "../../_components/shell/page-shell";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  // Not for a search engine: it is a page somebody is sent a link to.
  return pageMetadata(raw, "review/interface", { title: dict.interfaceReview.title, description: dict.interfaceReview.intro, noindex: true });
}

/**
 * Heidi's own sentences in the reader's language, one round at a time
 * (`lib/domain/review/interface.ts`). Reached only by an invitation made in
 * /manage; the language is the page's own, so a Romansh link opens the
 * Romansh sentences.
 */
export default async function InterfaceReviewPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const dict = getDictionary(locale);
  const t = dict.interfaceReview;
  const reference = referenceLocale(locale);
  const answered = dbConfigured() ? await answeredIn(run, locale).catch(() => new Map<string, number>()) : new Map<string, number>();
  const meant = interfaceSentences(reference).byKey;
  const round = nextRound(interfaceSentences(locale).list, answered).map((s) => ({ ...s, meant: meant.get(s.key) }));

  return (
    <Shell>
      <PageHeader title={t.title} />
      <div className="mt-6 max-w-measure rounded-control border border-border-subtle bg-surface-raised p-5" data-review-welcome>
        <ViaNote />
        <p className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{t.hello}</p>
        <p className="mt-2 text-base leading-relaxed text-fg-secondary">{t.intro}</p>
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">{t.kept}</p>
      </div>
      <InterfaceReview
        locale={locale}
        referenceName={LOCALE_NAMES[reference]}
        sentences={round}
        t={{ ...t, unsure: dict.nativeReview.unsure, better: dict.nativeReview.better, send: dict.nativeReview.send, noted: dict.nativeReview.noted, failed: dict.nativeReview.failed }}
        micT={dict.chat}
        moreHref={`/${locale}/review/interface`}
      />
    </Shell>
  );
}
