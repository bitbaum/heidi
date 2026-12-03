import type { Metadata } from "next";
import Link from "next/link";
import { isActive } from "@bitbaum/paykit/checkout";
import { signInMethods } from "@bitbaum/accountkit/auth";
import { auth, authEnabled, authStatus, mailConfigured } from "@/lib/auth";
import { signInPath } from "@/lib/auth/paths";
import { caps } from "@/lib/config/caps";
import { pageMetadata } from "@/lib/config/seo";
import { passModelConfigured } from "@/lib/domain/model/pass-model";
import { getDictionary } from "@/lib/i18n";
import { authLabels } from "@/lib/i18n/auth-labels";
import { formatDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { freeBenefits, passBenefits, type Benefit } from "@/lib/pay/plan-cards";
import { plansOffer, type Price } from "@/lib/pay/plans";
import { passesEnabled } from "@/lib/pay/service";
import { entitlementOf } from "@/lib/pay/store";
import { HeidiSignUp } from "../_components/auth/auth-screens";
import { CountView } from "../_components/shared/count-view";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { RedeemCode } from "../pass/redeem-code";
import { PlansView, type PeriodView } from "./plans-view";

// Prices, switches and the person's pass are read at request time.
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ join?: string; buy?: string; code?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "plans", { title: dict.plans.title, description: dict.plans.metaDescription });
}

const PERIODS = ["month", "year"] as const;
const isPeriod = (value: string | undefined): value is (typeof PERIODS)[number] => PERIODS.some((p) => p === value);

/**
 * The plans: Free, Heidi Pass, Organisations, and where a pass is bought.
 *
 * The pattern is the one people know from other subscription pages: a short
 * headline, cards in a row (stacked on a phone, the pass first), the pass
 * highlighted with a badge, one button on each card, short lines, fine print.
 *
 * WHAT IS TRUE IS READ, NOT WRITTEN. The questions a day come from
 * `lib/config/caps.ts`, the prices from the environment (`plansOffer`), and
 * the voice and model lines only where those are configured. While sales are
 * off or no price is set, no price is shown anywhere and the pass button is
 * «Coming soon, get notified», which keeps an address in our own database.
 *
 * THE WAY TO A PASS is three screens: this page; sign-up on this page (the
 * panel under the cards, then back here); the invoice. A person who comes
 * back from sign-up with `?buy=<period>` has the checkout started for them.
 *
 * `/pass` redirects here. A code is redeemed from «Have a code?» under the
 * cards.
 */
export default async function PlansPage({ params, searchParams }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const dict = getDictionary(locale);
  const t = dict.plans;
  const a = dict.pass.auto;

  const session = authEnabled ? await auth() : null;
  const actorId = session?.actorId ?? null;
  const pass = actorId ? await entitlementOf(actorId).catch(() => null) : null;
  const offer = plansOffer();
  const limits = caps();

  const number = new Intl.NumberFormat(LOCALE_TAGS[locale]);
  const money = (price: Price) =>
    price.currency === "CHF"
      ? new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "currency", currency: "CHF" }).format(price.amount / 100)
      : fill(a.sats, { sats: number.format(price.amount) });
  const words = (benefit: Benefit): string => {
    switch (benefit.id) {
      case "questions":
        return fill(t.freeQuestions, { n: number.format(benefit.n) });
      case "noLimit":
        return t.freeNoLimit;
      case "lessons":
        return t.freeLessons;
      case "browserVoice":
        return t.freeVoice;
      case "ownAllowance":
        return t.passOwn;
      case "dictation":
        return t.passDictation;
      case "model":
        return t.passModel;
      case "freeToo":
        return t.passFree;
    }
  };
  const passWords = (benefit: Benefit) =>
    benefit.id === "questions" ? fill(t.passQuestions, { n: number.format(benefit.n) }) : benefit.id === "noLimit" ? t.passNoLimit : words(benefit);

  const periods: PeriodView[] = offer.on
    ? offer.periods.map((p) => ({
        id: p.id,
        rail: p.rail,
        priceText: money(p.price),
        perText: p.id === "year" ? t.perYear : t.perMonth,
        payText: p.rail === "card" ? t.payCard : t.payBitcoin,
        label: p.id === "year" ? t.year : t.month,
      }))
    : [];
  const defaultPeriod = periods.find((p) => p.id === "year")?.id ?? periods[0]?.id ?? "year";
  const buying = offer.on && isPeriod(query.buy) && periods.some((p) => p.id === query.buy) && actorId ? query.buy : null;

  // Sign-up, on this page: for the pass the person chose or for a free account.
  const join = !actorId && authEnabled ? (query.join === "free" ? "free" : offer.on && isPeriod(query.join) && periods.some((p) => p.id === query.join) ? query.join : null) : null;
  const planPath = href(locale, "plans");
  const returnTo = join === "free" ? href(locale, "chat") : `${planPath}?buy=${join}`;
  const methods = signInMethods(process.env, mailConfigured());

  // A code can be redeemed wherever a pass can be held and somebody can sign in.
  const codes = passesEnabled() && authEnabled;

  return (
    <Shell>
      {/* globals.css hides the phone's bottom bar here: this page is read card by card. */}
      <span data-chrome="plans" hidden />
      <CountView step="plans:view" />
      <PageHeader title={t.headline} lead={t.lead} measure="24ch" />

      <Section>
        {isActive(pass) && pass && (
          <p role="status" className="mb-8 max-w-measure border-l-2 border-border-strong pl-4 leading-relaxed text-fg-primary">
            {fill(t.passActive, { date: formatDate(pass.expiresAt, locale) })}
          </p>
        )}

        <PlansView
          locale={locale}
          signedIn={Boolean(actorId)}
          on={offer.on}
          periods={periods}
          defaultPeriod={defaultPeriod}
          savePercent={offer.on ? offer.savingsPercent : null}
          autoBuy={buying}
          freeBullets={freeBenefits(limits).map(words)}
          passBullets={passBenefits(limits, { model: passModelConfigured() }).map(passWords)}
          orgBullets={[t.orgPasses, t.orgPilot]}
          paths={{ plans: planPath, chat: href(locale, "chat"), organisations: href(locale, "organisations") }}
          words={{
            periodLabel: t.periodLabel,
            save: t.save,
            freeName: t.freeName,
            freeTagline: t.freeTagline,
            freeCtaOut: t.freeCtaOut,
            freeCtaIn: t.freeCtaIn,
            passName: t.passName,
            passBadge: t.passBadge,
            passTagline: t.passTagline,
            passBuy: t.passBuy,
            passFailed: t.passFailed,
            starting: t.starting,
            soonButton: t.soonButton,
            soonTitle: t.soonTitle,
            soonLead: t.soonLead,
            emailLabel: t.emailLabel,
            notifyButton: t.notifyButton,
            notifyDone: t.notifyDone,
            notifyFailed: t.notifyFailed,
            soonFine: t.soonFine,
            orgName: t.orgName,
            orgTagline: t.orgTagline,
            orgPrice: t.orgPrice,
            orgCta: t.orgCta,
          }}
        />

        {offer.on && <p className="mb-0 mt-8 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.fine}</p>}

        <div className="mt-8 max-w-measure border-t border-border-subtle pt-6" data-plans="own-key">
          <h2 className="m-0 font-heading text-lg font-semibold text-fg-primary">{t.keyTitle}</h2>
          <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{t.keyLead}</p>
          <Link
            href={`${href(locale, "settings")}#model`}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary hover:bg-fg-primary hover:text-surface-page"
          >
            {t.keyLink}
          </Link>
        </div>

        {codes && (
          <details id="code" open={query.code === "1" || undefined} className="mt-4" data-pass="code">
            <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-link underline underline-offset-4 hover:text-accent">
              {t.codeLink}
            </summary>
            <div className="max-w-measure pb-2">
              <p className="mt-2 leading-relaxed text-fg-secondary">{a.codeLead}</p>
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
                  href={signInPath(`${planPath}?code=1`)}
                  className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary hover:bg-fg-primary hover:text-surface-page"
                >
                  {a.codeSignIn}
                </Link>
              )}
            </div>
          </details>
        )}
      </Section>

      {join && (
        <Section id="join">
          <CountView step="plans:signup" />
          <div className="max-w-md">
            <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{join === "free" ? authLabels(locale).createAccount : t.joinTitle}</h2>
            <p className="mb-6 mt-2 leading-relaxed text-fg-secondary">{t.joinLead}</p>
            {authStatus().ready ? (
              <HeidiSignUp
                labels={authLabels(locale)}
                methods={methods}
                next={returnTo}
                signUpPath={href(locale, "sign-up")}
                signInPath={`${href(locale, "sign-in")}?next=${encodeURIComponent(returnTo)}`}
              />
            ) : (
              <p className="font-mono text-sm text-fg-muted">{dict.auth.unavailable}</p>
            )}
          </div>
        </Section>
      )}
    </Shell>
  );
}
