import type { Metadata } from "next";
import Link from "next/link";
import { auth, authEnabled } from "@/lib/auth";
import { signInPath } from "@/lib/auth/paths";
import { PASS_LIST_PRICE } from "@/lib/config/payments";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { dbConfigured } from "@/lib/db";
import { GIFT_MESSAGE_MAX, gifts, type GiftView } from "@/lib/pay/gifts";
import { plansOffer, type Price } from "@/lib/pay/plans";
import { payEnv } from "@/lib/pay/settings";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { Notify } from "../plans/plans-view";
import { GiftForm } from "./gift-form";

// Prices, the sales switch and the buyer's own gifts are read at request time.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).gift;
  return pageMetadata(raw, "gift", { title: t.title, description: t.metaDescription });
}

/**
 * Give Heidi: a Heidi Pass bought for somebody else (`lib/pay/gifts.ts`).
 *
 * WHAT IT SAYS BEFORE ANYTHING IS PAID: one payment, never renews, the days
 * start when the code is redeemed, a code can be redeemed for 24 months, and
 * the buyer's own plan does not change. The price is the pass's
 * (`PASS_LIST_PRICE`), said whether or not it is on sale.
 *
 * SALES OFF (`HEIDI_SALES_ENABLED`): the same page, with «Coming soon» and
 * the notify form in place of the button, exactly as on /plans. A gift that
 * was already paid for is still listed and still redeemable.
 */
export default async function GiftPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.gift;
  const plans = dict.plans;
  const tag = LOCALE_TAGS[locale];

  const session = authEnabled ? await auth() : null;
  const actorId = session?.actorId ?? null;
  const offer = plansOffer(await payEnv());
  const chf = (rappen: number) => new Intl.NumberFormat(tag, { style: "currency", currency: "CHF" }).format(rappen / 100);
  const money = (price: Price) => (price.currency === "CHF" ? chf(price.amount) : fill(dict.pass.auto.sats, { sats: new Intl.NumberFormat(tag).format(price.amount) }));
  const mine: GiftView[] = actorId && dbConfigured() ? await gifts.of(actorId).catch(() => []) : [];
  const label = (id: "month" | "year") => (id === "year" ? t.year : t.month);
  const shown = offer.on ? offer.periods.map((o) => ({ id: o.id, price: money(o.price) })) : (["month", "year"] as const).map((id) => ({ id, price: chf(PASS_LIST_PRICE[id]) }));

  return (
    <Shell>
      <PageHeader title={t.headline} lead={t.lead} measure="24ch" />
      <Section>
        <div className="mx-auto flex max-w-[34rem] flex-col gap-8" data-gift="page">
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-base leading-relaxed text-fg-primary">
            {[...t.points, t.noCash].map((point) => (
              <li key={point} className="border-l-2 border-border-strong pl-4">
                {point}
              </li>
            ))}
          </ul>

          {offer.on && actorId ? (
            <GiftForm
              locale={locale}
              options={offer.periods.map((o) => ({ id: o.id, rail: o.rail, label: label(o.id), price: money(o.price) }))}
              words={{ buy: t.buy, starting: t.starting, failed: t.failed, recipientLabel: t.recipientLabel, recipientHint: t.recipientHint, messageLabel: t.messageLabel }}
              billing={plans.billing}
              messageMax={GIFT_MESSAGE_MAX}
            />
          ) : (
            <div className="flex flex-col gap-4" data-gift={offer.on ? "sign-in" : "soon"}>
              <ul className="m-0 grid list-none grid-cols-safe gap-3 p-0 sm:grid-cols-2">
                {shown.map((o) => (
                  <li key={o.id} className="flex min-w-0 flex-col gap-1 rounded-control border border-border-subtle p-4">
                    <p className="m-0 text-sm font-medium text-fg-secondary">{label(o.id)}</p>
                    <p className="m-0 font-heading text-2xl font-semibold text-fg-primary">{o.price}</p>
                  </li>
                ))}
              </ul>
              {offer.on ? (
                <Link
                  href={signInPath(href(locale, "gift"))}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-action px-5 text-center font-semibold text-on-action hover:opacity-90"
                >
                  {t.signIn}
                </Link>
              ) : (
                <Notify
                  locale={locale}
                  words={{
                    soonButton: plans.soonButton,
                    soonLead: plans.soonLead, roadmap: { href: `${href(locale, "roadmap")}#step-paid-plans`, label: plans.soonRoadmap },
                    emailLabel: plans.emailLabel,
                    notifyButton: plans.notifyButton,
                    notifyDone: plans.notifyDone,
                    notifyFailed: plans.notifyFailed,
                    soonFine: plans.soonFine,
                  }}
                />
              )}
            </div>
          )}

          {mine.length > 0 && (
            <section aria-labelledby="gift-mine" data-gift="mine">
              <h2 id="gift-mine" className="m-0 font-heading text-lg font-semibold text-fg-primary">
                {t.mineTitle}
              </h2>
              <ul className="m-0 mt-3 flex list-none flex-col p-0">
                {mine.map((gift) => (
                  <li key={gift.checkoutId} className="border-b border-border-subtle py-3" data-gift-status={gift.status}>
                    <p className="m-0 text-base font-medium text-fg-primary">
                      <Link href={`/${locale}/pass/checkout/${gift.checkoutId}`} prefetch={false} className="underline underline-offset-4">
                        {fill(t.mineItem, { days: String(gift.days), hint: gift.hint })}
                      </Link>
                    </p>
                    <p className="m-0 mt-1 text-sm leading-relaxed text-fg-secondary">
                      {gift.status === "waiting" ? fill(t.status.waiting, { date: gift.redeemBy ? formatDate(gift.redeemBy, locale) : "" }) : t.status[gift.status]}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Link href={`${href(locale, "plans")}?code=1#code`} className="inline-flex min-h-11 items-center text-base text-link underline underline-offset-4 hover:text-accent">
            {t.haveCode} →
          </Link>
        </div>
      </Section>
    </Shell>
  );
}
