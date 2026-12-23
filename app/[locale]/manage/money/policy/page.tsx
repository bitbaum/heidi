import type { Metadata } from "next";
import Link from "next/link";
import "@bitbaum/adminkit/styles.css";
import { pageMetadata } from "@/lib/config/seo";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { Frame } from "../../frame";
import { savePolicy } from "./policy-action";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * WHAT AI MAY COST: the owner's money policy, on the fleet's screen
 * (`@bitbaum/adminkit/react` `AiMoney`). How much of every payment is kept,
 * and the most that may be lost on people who do not pay. The meter reads it
 * (`lib/domain/spend/policy.ts`). Admins only (`Frame`).
 */
export default async function Policy({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ saved?: string; problem?: string }> }) {
  const { locale: raw } = await params;
  const { saved, problem } = await searchParams;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  return (
    <Frame locale={locale} current="money" lead="">
      {async () => {
        const { AiMoney } = await import("@bitbaum/adminkit/react");
        const { isPolicyField } = await import("@bitbaum/adminkit/spend");
        const { backOfficeLang } = await import("@bitbaum/adminkit");
        const { brand } = await import("@/lib/config/brand");
        const { moneyPolicy, planCeilingMicro } = await import("@/lib/domain/spend/policy");
        const { payEnv } = await import("@/lib/pay/settings");
        const { subscriptionPlans } = await import("@/lib/config/payments");
        const { run } = await import("@/lib/db/run");
        const { marginReport } = await import("@/lib/domain/owner/margin");
        const { francs } = await import("@/lib/domain/admin/ai-costs");
        const { safetyWords } = await import("@/lib/i18n/dictionaries/portal-safety");
        const env = await payEnv().catch(() => process.env);
        const policy = await moneyPolicy();
        const month = await marginReport(run, new Date(), env).catch(() => null);
        // The monthly plans: a year is the same share of a twelfth of its price.
        const plans = subscriptionPlans(env)
          .filter((plan) => plan.interval === "month")
          .map((plan) => {
            const tier = plan.id.startsWith("max") ? "max" : "plus";
            return { name: `${brand.name} ${tier === "max" ? "Max" : "Plus"}`, priceMicro: plan.price.amount * 10_000, ceilingMicro: planCeilingMicro(tier, policy) };
          });
        return (
          <div className="grid max-w-measure gap-8">
            <p className="m-0">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {operatorWords(locale).screens.money}
              </Link>
            </p>
            <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{safetyWords(locale).policy}</h2>
            <AiMoney
              product={brand.name}
              lang={backOfficeLang(locale)}
              policy={policy}
              money={(micro) => francs(micro, LOCALE_TAGS[locale])}
              currency="CHF"
              month={month ? { paidInMicro: month.revenueMicro, paidAiMicro: month.costMicro - month.lossMicro, lossAiMicro: month.lossMicro } : null}
              plans={plans}
              save={savePolicy.bind(null, locale)}
              problem={isPolicyField(problem) ? problem : null}
              saved={saved === "1"}
            />
          </div>
        );
      }}
    </Frame>
  );
}
