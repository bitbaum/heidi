import type { Metadata } from "next";
import Link from "next/link";
import { isActive } from "@bitbaum/paykit/checkout";
import { auth, authEnabled } from "@/lib/auth";
import { signInPath } from "@/lib/auth/paths";
import { payee } from "@/lib/config/payments";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { passModelConfigured } from "@/lib/domain/model/pass-model";
import { passLead } from "@/lib/pay/pass-lead";
import { serverVoiceConfigured } from "@/lib/voice/server-tts";
import { passesEnabled, paymentsState, type RailId } from "@/lib/pay/service";
import { entitlementOf } from "@/lib/pay/store";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { BuyPass } from "./buy-pass";
import { RedeemCode } from "./redeem-code";

// The payee and the prices are read from the environment of the running
// server, and the learner's pass from the database.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  // The description is a promise too: no "you pay Heidi in Bitcoin" in a
  // search result while there is nothing to pay for.
  // Nor while only francs are taken: `dict.pass.lead` is about Bitcoin.
  const payments = paymentsState();
  const description = payments.state === "on" && payments.config ? dict.pass.lead : passLead(dict.pass.auto, { voice: serverVoiceConfigured(), model: false });
  return pageMetadata(raw, "pass", { title: dict.pass.title, description });
}

/**
 * How Heidi is paid, and where a pass is taken up.
 *
 * A PASS COMES TWO WAYS. Bought here with Bitcoin, when a price is set; or
 * from a code the owner issued to somebody who paid another way, which is how
 * an organisation gets passes for its people (`lib/pay/codes.ts`). The second
 * needs no price, so the code field is here whenever there is a database and
 * accounts, whether or not anything is sold.
 *
 * WHILE NO PRICE IS SET: nothing is sold, so no payment is offered. The page
 * says what a pass is, takes a code, says that passes are not sold for
 * Bitcoin yet and points an organisation at the page written for it. It used
 * to show the OrangeCat button here as well, under a sentence explaining that
 * the payment could not be matched to an account: a pay button on a page that
 * grants nothing for the payment.
 *
 * WHEN SOMETHING IS SOLD: one card per pass, and on it one price and one
 * button for each RAIL that is switched on: francs through Stripe (card,
 * TWINT), Bitcoin through OrangeCat. Either rail may be on without the
 * other, and the page says about each only what is true of it. Heidi asks
 * the provider for the checkout itself, so it knows whose it is, and the pass
 * starts when the payment settles.
 *
 * The button to Heidi's public page on OrangeCat is last and is not a pay
 * button for a pass: a payment there supports Heidi and starts none, and it
 * says so. It is there only while the Bitcoin rail is.
 *
 * ONE KIND OF PRIMARY ACTION: buying a pass. Redeeming a code and the link
 * to OrangeCat are outlined. The page used to have four filled buttons.
 *
 * WHAT A PASS IS SAID TO BUY is read from the deployment, not written here:
 * the stronger model is promised only where one is configured and paid calls
 * are let through (`passModelConfigured`).
 *
 * The address comes from `lib/config/payments.ts`. No component writes it.
 */
export default async function PassPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.pass;
  const a = t.auto;
  const { url } = payee();

  const payments = paymentsState();
  // A code can be redeemed wherever a pass can be held and somebody can sign in.
  const codes = passesEnabled() && authEnabled;
  const session = codes || payments.state === "on" ? (authEnabled ? await auth() : null) : null;
  const actorId = session?.actorId ?? null;
  const pass = actorId ? await entitlementOf(actorId).catch(() => null) : null;
  const number = new Intl.NumberFormat(LOCALE_TAGS[locale]);
  const lead = passLead(a, { voice: serverVoiceConfigured(), model: passModelConfigured() });

  const mine = isActive(pass) && pass && (
    <p className="mb-8 max-w-measure border-l-2 border-border-strong pl-4 leading-relaxed text-fg-primary">
      {fill(a.active, { date: formatDate(pass.expiresAt, locale) })}
    </p>
  );

  const redeem = codes && (
    <div data-pass="code">
      <h3 className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{a.codeTitle}</h3>
      <p className="mt-2 max-w-measure leading-relaxed text-fg-secondary">{a.codeLead}</p>
      {actorId ? (
        <RedeemCode
          locale={locale}
          words={{
            label: a.codeLabel,
            redeem: a.codeRedeem,
            redeemed: a.codeRedeemed,
            unknown: a.codeUnknown,
            used: a.codeUsed,
            failed: a.codeFailed,
            tooMany: a.codeTooMany,
          }}
        />
      ) : (
        <Link
          href={signInPath(href(locale, "pass"))}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary hover:bg-fg-primary hover:text-surface-page"
        >
          {a.codeSignIn}
        </Link>
      )}
      <p className="mt-8 max-w-measure text-sm leading-relaxed text-fg-secondary">
        {a.orgNote}{" "}
        <Link href={href(locale, "organisations")} className="text-link underline underline-offset-4 hover:text-accent">
          {dict.nav.organisations}
        </Link>
      </p>
    </div>
  );

  if (payments.state === "off") {
    return (
      <Shell>
        <PageHeader title={a.title} lead={lead} />
        <Section>
          {mine}
          {redeem}
          <p
            role="status"
            data-pass="off"
            className={`max-w-measure rounded-control border border-border-subtle bg-surface-sunk p-4 text-fg-secondary ${redeem ? "mt-10" : ""}`}
          >
            {codes ? a.notSold : a.off}
          </p>
          <Link
            href={href(locale, "chat")}
            className="mt-6 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
          >
            {dict.nav.chat}
          </Link>
        </Section>
      </Shell>
    );
  }

  // One card per pass, with every rail that sells it. The order of the
  // rails is `paymentsState`'s, the order of the passes the first rail's.
  const planIds = [...new Set(payments.rails.flatMap((rail) => rail.plans.map((plan) => plan.id)))];
  const offers = planIds.map((id) => {
    const on = payments.rails.flatMap((rail) => {
      const plan = rail.plans.find((p) => p.id === id);
      return plan ? [{ rail: rail.id, plan }] : [];
    });
    return { id, days: on[0].plan.days, on };
  });
  const price = (rail: RailId, amount: number) =>
    rail === "card"
      ? new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "currency", currency: "CHF" }).format(amount / 100)
      : fill(a.sats, { sats: number.format(amount) });

  return (
    <Shell>
      <PageHeader title={a.title} lead={lead} />

      <Section>
        {isActive(pass) && pass && (
          <p className="mb-8 max-w-measure border-l-2 border-border-strong pl-4 leading-relaxed text-fg-primary">
            {fill(a.active, { date: formatDate(pass.expiresAt, locale) })}{" "}
            <span className="text-fg-secondary">{a.extend}</span>
          </p>
        )}

        <ul className="grid grid-cols-safe gap-4 sm:grid-cols-2" data-pass="plans">
          {offers.map((offer, index) => (
            <li key={offer.id} className="flex min-w-0 flex-col gap-5 rounded-control border border-border-subtle p-5">
              <p className="font-heading text-2xl font-semibold text-fg-primary">{fill(a.days, { days: String(offer.days) })}</p>
              {offer.on.map(({ rail, plan }) => (
                <div key={rail} data-rail={rail} className="flex min-w-0 flex-col gap-2">
                  <p className="font-mono text-fg-secondary">{price(rail, plan.price.amount)}</p>
                  {actorId && (
                    <BuyPass
                      plan={plan.id}
                      rail={rail}
                      locale={locale}
                      label={rail === "card" ? a.cardBuy : a.buy}
                      failed={rail === "card" ? a.cardFailed : a.failed}
                      // One filled button on the screen: the first pass's. The year is outlined.
                      primary={index === 0 && rail === offer.on[0].rail}
                    />
                  )}
                </div>
              ))}
              {!actorId && (
                <Link
                  href={signInPath(href(locale, "pass"))}
                  className={`inline-flex min-h-11 items-center justify-center rounded-control px-5 text-center font-medium ${
                    index === 0
                      ? "bg-action text-on-action hover:opacity-90"
                      : "border border-border-strong text-fg-primary hover:bg-fg-primary hover:text-surface-page"
                  }`}
                >
                  {a.signIn}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex max-w-measure flex-col gap-4 text-sm leading-relaxed text-fg-secondary">
          {payments.card && <p>{a.cardHow}</p>}
          {payments.config && <p>{a.how}</p>}
        </div>
      </Section>

      {redeem && <Section>{redeem}</Section>}

      {payments.config && (
        <Section title={a.supportTitle} lead={t.lead}>
          <a
            href={url}
            rel="noopener"
            data-pay="orangecat"
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary hover:bg-fg-primary hover:text-surface-page"
          >
            {t.button}
          </a>
          <p className="mt-6 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.how}</p>
          <p className="mt-4 max-w-measure text-sm leading-relaxed text-fg-secondary">{a.payeeNote}</p>
        </Section>
      )}
    </Shell>
  );
}
