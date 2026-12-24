import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { Frame } from "../../frame";
import { BankForm } from "./bank-form";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * Cash from the bank statement (`lib/kits/bank/camt.ts`): the owner chooses a
 * camt.053 file from the e-banking, sees what it holds, and takes the closing
 * balance as the day's cash. Only the balance is stored, as on the costs page;
 * the bookings are shown and dropped. Admins only (`Frame`).
 */
export default async function Bank({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  return (
    <Frame locale={locale} sub current="money" lead="">
      {async () => {
        const { bankWords } = await import("@/lib/i18n/dictionaries/portal-bank");
        const { formatDate } = await import("@/lib/i18n/dates");
        const w = bankWords(locale);
        const { COST_PRESETS } = await import("@bitbaum/adminkit/metrics");
        const { costWords } = await import("@/lib/i18n/dictionaries/metrics");
        const { wordsLocale } = await import("@/lib/i18n/dictionaries/operator");
        const cw = costWords(wordsLocale(locale));
        const presets = COST_PRESETS.map((p) => ({ key: p.key, label: cw.presets[p.key]?.label ?? p.label }));
        const { run } = await import("@/lib/db/run");
        const { entries, costFacts } = await import("@/lib/domain/owner/costs");
        const cash = await entries(run)
          .then((list) => costFacts(list, new Date()).cash ?? null)
          .catch(() => null);
        const money = (minor: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "currency", currency: "CHF" }).format(minor / 100);
        return (
          <div lang={LOCALE_TAGS[locale]} className="grid max-w-measure gap-8">
            <p className="m-0 max-md:hidden">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {operatorWords(locale).screens.money}
              </Link>
            </p>
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
              {cash ? (
                <p className="mb-0 mt-3 text-sm text-fg-primary">
                  {w.latest.replace("{amount}", money(cash.balance)).replace("{day}", formatDate(cash.at.toISOString(), locale, "short"))}
                </p>
              ) : null}
            </header>
            <BankForm locale={locale} words={w} presets={presets} />
          </div>
        );
      }}
    </Frame>
  );
}
