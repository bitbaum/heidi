import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { renderSVG } from "uqr";
import { auth, authEnabled } from "@/lib/auth";
import { signInPath } from "@/lib/auth/paths";
import { chfPrice, isSubscriptionPlan, passDays } from "@/lib/config/payments";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { checkoutView } from "@/lib/pay/service";
import { Shell } from "../../../_components/shell/page-shell";
import { CheckoutStatus } from "./checkout-status";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale: raw } = await params;
  // Somebody's own invoice: its address is written nowhere in the head.
  return pageMetadata(raw, null, { title: getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).pass.auto.title });
}

/**
 * One checkout and whether it has been paid. For Bitcoin: the code to scan
 * and the link that opens a wallet. For francs: the way to Stripe's payment
 * page, and this is also where Stripe sends the buyer back to, so the first
 * thing it does is ask whether the money has arrived.
 *
 * Rendered on the server from the stored checkout, so the QR code is in the
 * HTML and needs no script to appear. Only the person it was made for can
 * open it; for anybody else it does not exist.
 */
export default async function CheckoutPage({ params }: { params: Params }) {
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const t = getDictionary(locale).pass.auto;

  const session = authEnabled ? await auth() : null;
  if (!session?.actorId) redirect(signInPath(`/${locale}/pass/checkout/${id}`));

  const view = await checkoutView(id, session.actorId).catch(() => null);
  if (!view) notFound();

  // Heidi Plus and Max come back here from Stripe too: the same page, the plan's own words.
  const plans = getDictionary(locale).plans;
  const plus = isSubscriptionPlan(view.planId) ? (view.planId.startsWith("max-") ? { ...plans.plus, ...plans.max, review: { ...plans.plus.review, ...plans.max.review } } : plans.plus) : null;
  const days = plus ? null : passDays(view.planId);
  const card = view.rail === "card";
  const chf = chfPrice(view.planId);
  // Francs are stored in rappen; sats are whole.
  const title = plus
    ? view.planId.endsWith("-year")
      ? plus.review.nameYear
      : plus.review.nameMonth
    : card
    ? fill(t.cardCheckoutTitle, { price: new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "currency", currency: view.currency }).format(view.amount / 100) })
    : fill(t.checkoutTitle, { sats: new Intl.NumberFormat(LOCALE_TAGS[locale]).format(view.amount) });
  // A wide quiet zone and black on white whatever the theme: a wallet's
  // camera reads contrast, not the brand.
  const qr = view.invoice ? renderSVG(view.invoice, { border: 2, ecc: "M" }) : null;

  return (
    <Shell>
      <div className="mx-auto max-w-md py-10 sm:py-14">
        <h1 className="font-heading text-3xl font-semibold tracking-display text-fg-primary">
          {title}
        </h1>
        {days !== null && <p className="mt-2 text-fg-secondary">{fill(t.days, { days: String(days) })}</p>}
        {/* The price in francs, beside the invoice in sats, where the owner set one. */}
        {!card && chf !== null && (
          <p className="mt-1 text-fg-secondary" data-checkout="chf">
            {fill(getDictionary(locale).plans.checkoutChf, { price: new Intl.NumberFormat(LOCALE_TAGS[locale], { minimumFractionDigits: 2 }).format(chf / 100) })}
          </p>
        )}

        <CheckoutStatus
          id={view.id}
          locale={locale}
          initial={{ state: view.state, expiresAt: view.entitlement?.expiresAt ?? null }}
          invoice={view.invoice}
          payUrl={view.payUrl}
          words={{
            // The same four moments on either rail, in that rail's words.
            scan: card ? t.cardPending : t.scan,
            openWallet: card ? t.cardContinue : t.openWallet,
            copy: t.copy,
            copied: t.copied,
            waiting: t.waiting,
            paid: plus ? plus.paid : t.paid,
            expired: card ? t.cardExpired : t.expired,
            again: card ? t.cardAgain : t.again,
            qrLabel: t.qrLabel,
          }}
          backHref={href(locale, "plans")}
          chatHref={`${href(locale, "chat")}?pass=active`}
          toChat={getDictionary(locale).plans.toChat}
        >
          {qr && (
            <div
              role="img"
              aria-label={t.qrLabel}
              className="mx-auto mt-6 w-full max-w-xs rounded-control border border-border-subtle bg-white p-2 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
          )}
        </CheckoutStatus>

        {!card && <p className="mt-8 text-sm leading-relaxed text-fg-secondary">{t.payeeNote}</p>}
        <Link href={href(locale, "plans")} className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4">
          {t.back}
        </Link>
      </div>
    </Shell>
  );
}
