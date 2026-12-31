import type { Metadata } from "next";
import { kitLang } from "@/lib/i18n/admin-lang";
import { growthKitWords } from "@/lib/i18n/dictionaries/adminkit.ru";
import Link from "next/link";
import "@bitbaum/adminkit/styles.css";
import { CallGuide, CustomerPath } from "@bitbaum/adminkit/growth/react";
import { GUIDE_TYPES, heidiCallGuide } from "@/lib/config/call-guide";
import { customerPath } from "@/lib/config/customer-path";
import { manageMetadata } from "@/lib/config/seo-manage";
import { callerOf, signatureOf } from "@/lib/domain/operator/sales";
import { wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { salesWords } from "@/lib/i18n/dictionaries/sales";
import { segmentDefaults } from "@/lib/config/segments";
import { Frame } from "../../frame";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ type?: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return manageMetadata((await params).locale);
}

/**
 * How to sell: the phone guide to practise with, per customer type, and
 * everything the customer then gets and sees (`lib/config/customer-path.ts`).
 */
export default async function SellPage({ params, searchParams }: Params) {
  const { locale } = await params;
  const { type } = await searchParams;
  const lang = wordsLocale(locale);
  const s = salesWords(lang);
  const w = s.sell;
  const chosen = GUIDE_TYPES.find((id) => id === type) ?? GUIDE_TYPES[0]!;
  const names = new Map(segmentDefaults(lang).map((p) => [p.id, p.name]));
  const here = `/${locale}/manage/growth`;
  return (
    <Frame locale={locale} current="growth" lead={w.lead} sub>
      {async (me) => (
        <div className="max-w-measure" data-sell={chosen}>
          <h2 className="m-0 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{w.title}</h2>
          <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{w.lead}</p>
          <nav aria-label={w.type} className="mt-5">
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {GUIDE_TYPES.map((id) => (
                <li key={id}>
                  <Link href={`${here}/sell?type=${id}`} prefetch={false} aria-current={id === chosen ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-control border px-4 text-sm font-medium ${id === chosen ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-subtle text-fg-primary hover:border-border-strong"}`}>
                    {names.get(id) ?? id}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <section aria-labelledby="sell-phone" className="mt-10">
            <h3 id="sell-phone" className="m-0 font-heading text-xl font-semibold leading-snug text-fg-primary">{w.phone}</h3>
            <p className="mb-5 mt-1 text-sm text-fg-secondary">{w.practise}</p>
            <CallGuide key={chosen} guide={heidiCallGuide(chosen, { caller: callerOf(me.name) })} lang={kitLang(lang)} words={{ ...growthKitWords(lang), outcomes: s.org.outcomes }} />
          </section>
          <section aria-labelledby="sell-see" className="mt-14">
            <h3 id="sell-see" className="m-0 font-heading text-xl font-semibold leading-snug text-fg-primary">{w.see}</h3>
            <p className="mb-5 mt-1 text-sm text-fg-secondary">{w.seeLead}</p>
            <CustomerPath steps={customerPath(chosen, lang, { from: signatureOf(me.name) })} lang={kitLang(lang)} words={growthKitWords(lang)} />
          </section>
        </div>
      )}
    </Frame>
  );
}
