import type { Metadata } from "next";
import Link from "next/link";
import { isActive } from "@bitbaum/paykit/checkout";
import { formatMoney } from "@bitbaum/paykit/plans";
import { BYOK_VENDORS } from "@bitbaum/ai-kit/byok";
import { signInMethods } from "@bitbaum/accountkit/auth";
import { auth, authEnabled, authStatus, mailConfigured } from "@/lib/auth";
import { signInPath } from "@/lib/auth/paths";
import { caps } from "@/lib/config/caps";
import { isSubscriptionPlan, type SubscriptionPlanId, type SubscriptionTier } from "@/lib/config/payments";
import { pageMetadata } from "@/lib/config/seo";
import { maxModelConfigured, passModelConfigured } from "@/lib/domain/model/pass-model";
import { getDictionary } from "@/lib/i18n";
import { authLabels } from "@/lib/i18n/auth-labels";
import { formatDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { freeBenefits, NATIVE_RECORDINGS_EXIST, paidBenefits, type Benefit, type PaidBenefit } from "@/lib/pay/plan-cards";
import { plansOffer, type Price } from "@/lib/pay/plans";
import { passesEnabled } from "@/lib/pay/service";
import { overlapFor, subscriptionOffer, type TierOffer } from "@/lib/pay/plus";
import { payEnv } from "@/lib/pay/settings";
import { remindersOn } from "@/lib/mail/store";
import { entitlementOf } from "@/lib/pay/store";
import { HeidiSignUp } from "../_components/auth/auth-screens";
import { CountView } from "../_components/shared/count-view";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { RedeemCode } from "../pass/redeem-code";
import { BuyPass } from "../pass/buy-pass";
import { PlansView, type SubscriptionView, type TierWords } from "./plans-view";
import { PlusReview } from "./plus-review";

// Prices, switches and the person's pass are read at request time.
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ join?: string; buy?: string; code?: string; review?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "plans", { title: dict.plans.title, description: dict.plans.metaDescription });
}

const PERIODS = ["month", "year"] as const;
const isPeriod = (value: string | undefined): value is (typeof PERIODS)[number] => PERIODS.some((p) => p === value);

/** `?review=` and `?join=` name a plan (`max-year`); a bare `month`/`year` is Plus's, as links made before Max say. */
const planParam = (value: string | undefined): SubscriptionPlanId | null =>
  isSubscriptionPlan(value) ? value : value === "month" || value === "year" ? `plus-${value}` : null;


/**
 * The plans: Free, Heidi Plus, Heidi Max, your own AI key, Organisations;
 * the one-time Bitcoin pass under them; and the review step before Stripe.
 *
 * The screen is `@bitbaum/paykit/react` (`PlanPicker`, `PlanReview`), the
 * shape people know from subscription pages: a switch for the tier, two
 * period cards with the yearly saving, one button, the renewal terms right
 * under it. This page only decides what is true and says it in words.
 *
 * WHAT IS TRUE IS READ, NOT WRITTEN. The questions a day come from
 * `lib/config/caps.ts`, the prices from the owner's settings over the
 * environment (`payEnv`, `subscriptionOffer`, `plansOffer`), the saving is
 * computed from them (paykit's `subscriptionPricing`), and the voice and
 * model lines appear only where those are configured; what Max promises and
 * does not have yet says «bald». While a tier is not priced, it shows «Coming
 * soon» and the notify form, and no price at all. Priced while payments are
 * not switched on, it shows its prices and says that payment is not on.
 *
 * THE WAY TO A SUBSCRIPTION is: this page; sign-up on this page if needed
 * (the panel under the picker, then back with `?review=<plan>`); the review
 * step (`?review=plus-month|max-year|…`), whose button opens Stripe's page.
 * With a Stripe TEST key, the picker and the review say «Testmodus».
 *
 * `/pass` redirects here. A code is redeemed from «Have a code?».
 */
export default async function PlansPage({ params, searchParams }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const dict = getDictionary(locale);
  const t = dict.plans;
  const p = t.plus;
  const m = t.max;
  const a = dict.pass.auto;
  const tag = LOCALE_TAGS[locale];

  const session = authEnabled ? await auth() : null;
  const actorId = session?.actorId ?? null;
  const pass = actorId ? await entitlementOf(actorId).catch(() => null) : null;
  const env = await payEnv();
  const offer = plansOffer(env);
  const subs = subscriptionOffer(env);
  const limits = caps();

  const number = new Intl.NumberFormat(tag);
  const money = (price: Price) =>
    price.currency === "CHF"
      ? new Intl.NumberFormat(tag, { style: "currency", currency: "CHF" }).format(price.amount / 100)
      : fill(a.sats, { sats: number.format(price.amount) });
  const chf = (amount: number) => formatMoney({ amount, currency: "CHF" }, tag);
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
    }
  };
  // Plus and Max: one shape, every number from the tier's effective caps (`plan-cards.ts`).
  const paidWords = (tier: "plus" | "max", benefit: PaidBenefit): string => {
    const line = (() => {
      switch (benefit.id) {
        case "questions":
          return fill(t.freeQuestions, { n: number.format(benefit.n) });
        case "noLimit":
          return t.freeNoLimit;
        case "voice":
          return fill(t.paidVoice, { n: number.format(benefit.minutes) });
        case "dictation":
          return fill(t.paidDictation, { n: number.format(benefit.n) });
        case "review":
          return benefit.days === 7 ? t.paidReviewWeekly : fill(t.paidReview, { n: number.format(benefit.days) });
        case "model":
          return tier === "max" ? m.model : t.passModel;
        case "recordings":
          return m.recordings;
        case "below":
          return tier === "max" ? m.plusAll : t.passFree;
      }
    })();
    return "soon" in benefit && benefit.soon ? fill(m.soon, { line }) : line;
  };
  const plusBenefits = paidBenefits("plus", process.env, { model: passModelConfigured(env) }).map((b) => paidWords("plus", b));
  const maxList = paidBenefits("max", process.env, { model: maxModelConfigured(env), recordings: NATIVE_RECORDINGS_EXIST }).map((b) => paidWords("max", b));

  const planPath = href(locale, "plans");
  const methods = signInMethods(process.env, mailConfigured());

  // ── Plus and Max, as the picker shows them ─────────────────────────────
  const payOff = subs.payable ? null : { title: t.payOffTitle, body: t.payOffBody };
  function viewOf(offered: TierOffer | undefined, cancel: string): SubscriptionView {
    if (!offered) return { on: false, soonPrice: p.soonPrice };
    const { month, year, yearPerMonth, savePercent, intro } = offered.pricing;
    const periods = [];
    if (month) {
      periods.push({
        id: "month",
        label: p.monthly,
        price: chf(month.amount),
        per: p.perMonth,
        ...(intro
          ? {
              highlight: fill(intro.months === 1 ? p.introOne : p.introMany, { months: String(intro.months), price: chf(intro.amount.amount) }),
              detail: fill(p.thenMonth, { price: chf(month.amount) }),
            }
          : {}),
      });
    }
    if (year && yearPerMonth) {
      periods.push({
        id: "year",
        label: p.yearly,
        price: chf(year.amount),
        per: p.perYear,
        detail: fill(p.yearDetail, { price: chf(yearPerMonth.amount) }),
        ...(savePercent !== null ? { badge: fill(t.save, { percent: String(savePercent) }) } : {}),
      });
    }
    const fine = [p.fineRenew, cancel, p.finePrice];
    if (intro && month) fine.splice(1, 0, fill(p.fineIntro, { months: String(intro.months), price: chf(month.amount) }));
    // Said first, where it is true: a price shown is not yet a price that can be paid.
    if (payOff) fine.unshift(t.payOffLine);
    // Monthly first, as the owner asked: the intro is the offer.
    return { on: true, periods, defaultPeriod: periods[0]?.id ?? "month", fine };
  }
  const plusView = viewOf(subs.tiers.plus, p.fineCancel);
  const maxView = viewOf(subs.tiers.max, m.fineCancel);
  const priced = (tier: SubscriptionTier) => subs.tiers[tier]?.plans.map((plan) => plan.id as SubscriptionPlanId) ?? [];
  const pricedPlans = [...priced("plus"), ...priced("max")];
  const nextFor = (tier: SubscriptionTier) =>
    Object.fromEntries(
      priced(tier).map((plan) => [plan.slice(tier.length + 1), actorId ? `${planPath}?review=${plan}#review` : `${planPath}?join=${plan}#join`]),
    );

  // ── The review step ────────────────────────────────────────────────────
  const wanted = planParam(query.review);
  const review = actorId && wanted && pricedPlans.includes(wanted) ? wanted : null;
  const reviewData = review && actorId ? await reviewFor(review, actorId) : null;

  async function reviewFor(plan: SubscriptionPlanId, actor: string) {
    const tier: SubscriptionTier = plan.startsWith("max-") ? "max" : "plus";
    const interval = plan.endsWith("-year") ? "year" : "month";
    const offered = subs.tiers[tier];
    if (!offered) return null;
    const { month, year, yearPerMonth, savePercent, intro } = offered.pricing;
    const r = p.review;
    const mr = m.review;
    const price = interval === "month" ? month : year;
    if (!price) return null;
    const overlap = await overlapFor(actor).catch(() => null);
    const email = session?.user?.email ?? null;
    const reminders = mailConfigured() && Boolean(email) && !(await remindersOn(actor).catch(() => true));
    return {
      tier,
      summary: {
        name: tier === "max" ? (interval === "month" ? mr.nameMonth : mr.nameYear) : interval === "month" ? r.nameMonth : r.nameYear,
        price: chf(interval === "month" && intro ? intro.amount.amount : price.amount),
        per: interval === "month" ? r.perMonth : r.perYear,
        ...(interval === "month" && intro
          ? { detail: fill(r.introDetail, { months: String(intro.months), intro: chf(intro.amount.amount), price: chf(price.amount) }) }
          : interval === "year" && yearPerMonth && savePercent !== null
            ? { detail: fill(r.yearDetail, { price: chf(yearPerMonth.amount), percent: String(savePercent) }) }
            : {}),
        tax: r.tax,
      },
      notes: [
        { id: "renew", icon: "↻", title: r.renewTitle, line: interval === "month" ? r.renewMonth : r.renewYear },
        { id: "cancel", icon: "×", title: r.cancelTitle, line: r.cancelLine, more: tier === "max" ? mr.cancelMore : r.cancelMore },
        { id: "stripe", icon: "CHF", title: r.stripeTitle, line: r.stripeLine, more: r.stripeMore, link: { href: `${href(locale, "privacy")}#passPayments`, label: r.privacyLink } },
      ],
      account: email ? { label: r.accountLabel, value: email, hint: tier === "max" ? mr.accountHint : r.accountHint } : null,
      termRenew: tier === "max" ? mr.termRenew : r.termRenew,
      reminders,
      overlap: overlap
        ? overlap.kind === "subscription"
          ? { title: overlap.tier === "max" ? m.overlapTitle : r.overlapPlusTitle, body: `${r.overlapPlusBody} ${m.switchLine}`, manageable: overlap.manageable }
          : { title: fill(r.overlapPassTitle, { date: formatDate(overlap.until, locale) }), body: r.overlapPassBody, manageable: false }
        : // Nothing can be paid yet: the button says so instead of failing (`payOff`).
          payOff
          ? { ...payOff, manageable: false }
          : null,
    };
  }

  // ── Sign-up, on this page: for a subscription, for a one-time pass, or a free account ──
  const joinPlan = isSubscriptionPlan(query.join) && pricedPlans.includes(query.join) ? query.join : null;
  const join = !actorId && authEnabled
    ? query.join === "free"
      ? "free"
      : joinPlan
        ? joinPlan
        : offer.on && isPeriod(query.join) && offer.periods.some((o) => o.id === query.join)
          ? query.join
          : null
    : null;
  const returnTo = join === "free" ? href(locale, "chat") : joinPlan && join === joinPlan ? `${planPath}?review=${joinPlan}#review` : `${planPath}?buy=${join}`;

  // The one-time pass, in Bitcoin (or in francs where only that is priced): a
  // single payment that never renews. Back from sign-up with `?buy=` starts it.
  const buying = offer.on && isPeriod(query.buy) && offer.periods.some((o) => o.id === query.buy) && actorId ? query.buy : null;

  // A code can be redeemed wherever a pass can be held and somebody can sign in.
  const codes = passesEnabled() && authEnabled;
  const vendors = BYOK_VENDORS.map((v) => v.label).join(", ");

  const plusWords: TierWords = {
    name: p.name,
    tagline: p.tagline,
    badge: t.passBadge,
    periodsLabel: p.periodsLabel,
    benefitsLabel: p.benefitsLabel,
    continue: p.continue,
    benefits: plusBenefits,
  };
  const maxTierWords: TierWords = {
    name: m.name,
    tagline: m.tagline,
    periodsLabel: p.periodsLabel,
    benefitsLabel: p.benefitsLabel,
    continue: m.continue,
    benefits: maxList,
  };
  // «Testmodus»: on the picker and the review whenever the Stripe key is a test key, so nobody thinks they paid.
  const testMode = subs.testMode ? (
    <p role="status" data-pay="test-mode" className="mx-auto mb-6 max-w-[34rem] rounded-control border border-border-strong px-4 py-3 text-sm font-medium leading-relaxed text-fg-primary">
      {t.testMode}
    </p>
  ) : null;

  return (
    <Shell>
      {/* globals.css hides the phone's bottom bar here: this page is read card by card. */}
      <span data-chrome="plans" hidden />
      <CountView step="plans:view" />
      {!reviewData && <PageHeader title={t.headline} lead={t.lead} measure="24ch" />}

      {reviewData && review ? (
        <Section id="review">
          {testMode}
          <PlusReview
            locale={locale}
            plan={review}
            words={{
              step: p.review.step,
              title: p.review.title,
              termRenew: reviewData.termRenew,
              termReminders: p.review.termReminders,
              requiredHint: p.review.requiredHint,
              confirm: p.review.confirm,
              starting: p.review.starting,
              back: p.review.back,
              failed: t.passFailed,
              manage: p.manage.button,
              opening: p.manage.opening,
              manageFailed: p.manage.failedOpen,
            }}
            summary={reviewData.summary}
            notes={reviewData.notes}
            account={reviewData.account}
            reminders={reviewData.reminders}
            overlap={reviewData.overlap}
            backHref={planPath}
          />
        </Section>
      ) : (
        <Section>
          {isActive(pass) && pass && (
            <p role="status" className="mx-auto mb-8 max-w-[34rem] border-l-2 border-border-strong pl-4 leading-relaxed text-fg-primary">
              {fill(t.passActive, { date: formatDate(pass.expiresAt, locale) })}
            </p>
          )}
          {testMode}

          <PlansView
            locale={locale}
            label={t.switchLabel}
            plus={plusView}
            plusWords={plusWords}
            max={maxView}
            maxWords={maxTierWords}
            notifyWords={{
              soonButton: t.soonButton,
              soonLead: t.soonLead,
              emailLabel: t.emailLabel,
              notifyButton: t.notifyButton,
              notifyDone: t.notifyDone,
              notifyFailed: t.notifyFailed,
              soonFine: t.soonFine,
            }}
            free={{
              name: t.freeName,
              tagline: t.freeTagline,
              price: chf(0),
              benefits: freeBenefits(limits).map(words),
              href: actorId ? href(locale, "chat") : `${planPath}?join=free#join`,
              label: actorId ? t.freeCtaIn : t.freeCtaOut,
            }}
            ownKey={{
              name: t.keyTitle,
              tagline: t.keyTagline,
              price: chf(0),
              per: t.keyPer,
              benefits: [t.keyNoLimit, fill(t.keyVendors, { vendors }), t.keyBrowser],
              href: `${href(locale, "settings")}#model`,
              label: t.keyLink,
            }}
            organisations={{
              name: t.orgName,
              tagline: t.orgTagline,
              price: t.orgPrice,
              benefits: [t.orgPasses, t.orgPilot],
              href: `${href(locale, "organisations")}#start`,
              label: t.orgCta,
            }}
            paths={{ plus: nextFor("plus"), max: nextFor("max") }}
          />

          {offer.on && (
            <div className="mx-auto mt-12 max-w-[34rem] border-t border-border-subtle pt-6" data-plans="once">
              <h2 className="m-0 font-heading text-lg font-semibold text-fg-primary">{t.onceTitle}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{t.onceLead}</p>
              <ul className="m-0 mt-4 grid list-none grid-cols-safe gap-3 p-0 sm:grid-cols-2">
                {offer.periods.map((o) => (
                  <li key={o.id} className="flex min-w-0 flex-col gap-2 rounded-control border border-border-subtle p-4" data-once={o.id}>
                    <p className="m-0 text-sm font-medium text-fg-secondary">{o.id === "year" ? t.year : t.month}</p>
                    <p className="m-0 font-heading text-2xl font-semibold text-fg-primary">{money(o.price)}</p>
                    <p className="m-0 text-sm text-fg-secondary">{o.rail === "card" ? t.payCard : t.payBitcoin}</p>
                    {actorId ? (
                      <BuyPass
                        plan={o.id}
                        rail={o.rail}
                        locale={locale}
                        label={t.passBuy}
                        busyLabel={t.starting}
                        failed={t.passFailed}
                        primary={false}
                        autoStart={buying === o.id}
                      />
                    ) : (
                      <Link
                        href={`${planPath}?join=${o.id}#join`}
                        prefetch={false}
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary hover:bg-fg-primary hover:text-surface-page"
                      >
                        {t.passBuy}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {codes && (
            <details id="code" open={query.code === "1" || undefined} className="mx-auto mt-6 max-w-[34rem]" data-pass="code">
              <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-link underline underline-offset-4 hover:text-accent">
                {t.codeLink}
              </summary>
              <div className="pb-2">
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
      )}

      {join && (
        <Section id="join">
          <CountView step="plans:signup" />
          <div className="mx-auto max-w-md">
            <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">
              {join === "free" ? authLabels(locale).createAccount : joinPlan ? (joinPlan.startsWith("max-") ? m.joinTitle : p.joinTitle) : t.joinTitle}
            </h2>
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
