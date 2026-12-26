import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { priceNames, SUBSCRIPTION_PRICE_DEFAULTS, SUBSCRIPTION_TIERS } from "@/lib/config/payments";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { Frame } from "../../frame";
import { PaymentsForm, type PriceGroup } from "./payments-form";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * «Zahlungen»: the owner's prices, the sales switch and the Stripe key,
 * stored in Postgres (`lib/pay/settings.ts`) over the environment, and
 * «Stripe einrichten» (`lib/pay/stripe-setup.ts`). Admins only, like the rest
 * of «Geld». A secret is never sent to the page: set or not, its last four
 * characters and test or live.
 */
export default async function PaymentSettings({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const words = operatorWords(locale);
  const w = words.pay;
  const groups: PriceGroup[] = SUBSCRIPTION_TIERS.map((tier) => {
    const n = priceNames(tier);
    return {
      tier,
      title: tier === "max" ? "Heidi Max" : "Heidi Plus",
      fields: [
        { name: n.month, label: w.month, kind: "price" as const, unset: SUBSCRIPTION_PRICE_DEFAULTS[tier].month },
        { name: n.intro, label: w.intro, kind: "price" as const },
        { name: n.introMonths, label: w.introMonths, kind: "months" as const },
        { name: n.year, label: w.year, kind: "price" as const, unset: SUBSCRIPTION_PRICE_DEFAULTS[tier].year },
      ],
    };
  });
  return (
    <Frame locale={locale} sub current="money" lead={words.money.lead}>
      {async () => {
        const { settingsView, storedSettings } = await import("@/lib/pay/settings");
        const view = await storedSettings()
          .then((stored) => settingsView(stored))
          .catch(() => null);
        return (
          <div className="max-w-measure" data-manage-pay={view ? "read" : "unreadable"}>
            <p className="m-0 max-md:hidden">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {w.back}
              </Link>
            </p>
            <h2 className="mb-2 mt-6 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
            <p className="m-0 leading-relaxed text-fg-secondary">{w.lead}</p>
            {view ? (
              <PaymentsForm initial={view} groups={groups} words={w} />
            ) : (
              <p role="status" className="mt-6 text-fg-secondary">
                {words.money.unreadable}
              </p>
            )}
            <p className="mt-8">
              <Link href={`/${locale}/owner/payments`} prefetch={false} className="text-link underline underline-offset-4">
                {w.readiness} →
              </Link>
            </p>
          </div>
        );
      }}
    </Frame>
  );
}
