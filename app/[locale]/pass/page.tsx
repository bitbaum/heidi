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
import { passesEnabled, paymentsState } from "@/lib/pay/service";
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
  const description = paymentsState().state === "on" ? dict.pass.lead : dict.pass.auto.lead;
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
 * WHEN A PRICE IS SET: Heidi asks OrangeCat for an invoice itself, so it
 * knows whose it is, and the pass starts when the payment settles. The button
 * to Heidi's public page on OrangeCat stands beside the passes, with the
 * sentence that a payment there supports Heidi and starts no pass.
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
  const lead = passModelConfigured() ? a.leadModel : a.lead;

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

  return (
    <Shell>
      <PageHeader title={t.title} lead={t.lead}>
        <a
          href={url}
          rel="noopener"
          data-pay="orangecat"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-control bg-action px-6 text-center font-medium text-on-action hover:opacity-90"
        >
          {t.button}
        </a>
      </PageHeader>

      <Section title={t.howTitle}>
        <p className="max-w-measure leading-relaxed text-fg-secondary">{t.how}</p>
      </Section>

      <Section title={a.title} lead={lead}>
        <p className="max-w-measure leading-relaxed text-fg-secondary">{a.how}</p>

        {isActive(pass) && pass && (
          <p className="mt-6 max-w-measure border-l-2 border-border-strong pl-4 leading-relaxed text-fg-primary">
            {fill(a.active, { date: formatDate(pass.expiresAt, locale) })}{" "}
            <span className="text-fg-secondary">{a.extend}</span>
          </p>
        )}

        <ul className="mt-8 grid grid-cols-safe gap-4 sm:grid-cols-2">
          {payments.config.plans.map((plan) => (
            <li key={plan.id} className="flex min-w-0 flex-col gap-4 rounded-control border border-border-subtle p-5">
              <div>
                <p className="font-heading text-2xl font-semibold text-fg-primary">
                  {fill(a.days, { days: String(plan.days) })}
                </p>
                <p className="mt-1 font-mono text-fg-secondary">{fill(a.sats, { sats: number.format(plan.price.amount) })}</p>
              </div>
              {actorId ? (
                <BuyPass plan={plan.id} locale={locale} label={a.buy} failed={a.failed} />
              ) : (
                <Link
                  href={signInPath(href(locale, "pass"))}
                  className="inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 text-center font-medium text-on-action hover:opacity-90"
                >
                  {a.signIn}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <p className="mt-8 max-w-measure text-sm leading-relaxed text-fg-secondary">{a.payeeNote}</p>
      </Section>

      {redeem && <Section>{redeem}</Section>}
    </Shell>
  );
}
