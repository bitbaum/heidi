import type { Metadata } from "next";
import Link from "next/link";
import { isActive } from "@bitbaum/paykit/checkout";
import { formatMoney } from "@bitbaum/paykit/plans";
import { BYOK_VENDORS } from "@bitbaum/ai-kit/byok";
import { signInMethods } from "@bitbaum/accountkit/auth";
import { auth, authEnabled, authStatus, mailConfigured } from "@/lib/auth";
import { joinedHome, signInPath } from "@/lib/auth/paths";
import { caps } from "@/lib/config/caps";
import { isSubscriptionPlan, PASS_LIST_PRICE, type SubscriptionPlanId, type SubscriptionTier } from "@/lib/config/payments";
import { pageMetadata } from "@/lib/config/seo";
import { maxModelConfigured, passModelConfigured } from "@/lib/domain/model/pass-model";
import { getDictionary } from "@/lib/i18n";
import { authLabels } from "@/lib/i18n/auth-labels";
import { formatDate } from "@/lib/i18n/dates";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_LOCALE, LOCALE_TAGS, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { serverVoiceConfigured } from "@/lib/voice/server-tts";
import { freeBenefits, NATIVE_RECORDINGS_EXIST, paidBenefits, type Benefit, type PaidBenefit } from "@/lib/pay/plan-cards";
import { compareRows, yearSaving, type Cell } from "@/lib/pay/plan-compare";
import { resolvePlan } from "@/lib/pay/plan-badge";
import { planFactsOf } from "@/lib/pay/plan-standing";
import { DEFAULT_RULEBOOK } from "@/lib/domain/stammtisch/rulebook";
import { currentRules } from "@/lib/domain/stammtisch/wired";
import { pageCourseData } from "@/lib/course/request";
import { dbConfigured } from "@/lib/db";
import { plansOffer, type Price } from "@/lib/pay/plans";
import { passesEnabled } from "@/lib/pay/service";
import { callerIsOwner } from "@/lib/domain/owner/session";
import { orangeCatOpen } from "@/lib/pay/orangecat-plans";
import { holdsSubscription, overlapFor, plusStanding, subscriptionOffer, type TierOffer } from "@/lib/pay/plus";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { TEAM_PLAN_ID, planWordsOf } from "@/lib/pay/plan-badge";
import { standingLine } from "@/lib/pay/standing-line";
import { payEnv } from "@/lib/pay/settings";
import { remindersOn } from "@/lib/mail/store";
import { entitlementOf } from "@/lib/pay/store";
import { HeidiSignUp } from "../_components/auth/auth-screens";
import { FunnelView } from "../_components/shared/funnel-view";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { RedeemCode } from "../pass/redeem-code";
import { BuyPass } from "../pass/buy-pass";
import { Notify, PlansView, type CompareCell, type PlanId, type SubscriptionView, type TierWords } from "./plans-view";
import { PlusReview } from "./plus-review";
import { CTA } from "../_components/shared/cta";

// Prices, switches and the person's pass are read at request time.
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ join?: string; buy?: string; code?: string; review?: string; gift?: string }>;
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
 * The plans: Free, Heidi Plus and Heidi Max side by side, the table that
 * compares them, and under it the other ways to use Heidi (your own AI key,
 * organisations, the one-time pass); then the review step before Stripe.
 *
 * The three columns and the table are `plans-view.tsx`; the review step is
 * `@bitbaum/paykit/react`'s `PlanReview`. This page only decides what is
 * true and says it in words.
 *
 * WHAT IS TRUE IS READ, NOT WRITTEN. The counts come from
 * `lib/config/caps.ts` and the table's rows from `lib/pay/plan-compare.ts`;
 * the prices from the owner's settings over the environment over the
 * defaults (`payEnv`, `subscriptionOffer`, `SUBSCRIPTION_PRICE_DEFAULTS`);
 * the yearly saving is computed from them (`yearSaving`). What a plan is
 * meant to have and does not have yet is not named (`plan-compare.ts`).
 *
 * A PRICE IS SHOWN WHETHER OR NOT IT CAN BE PAID. While payments are not
 * switched on (`subs.payable`), each paid column shows its price and the
 * button is «Coming soon» with the notify form: nothing opens a checkout.
 * The yearly price is shown first; the switch above the columns changes both.
 *
 * THE WAY TO A SUBSCRIPTION, once payments are on: this page; sign-up on
 * this page if needed (the panel under the plans, then back with
 * `?review=<plan>`); the review step (`?review=plus-month|max-year|…`),
 * whose button opens Stripe's page, or OrangeCat's while there is no Stripe
 * (`onOrangeCat`): the same plans, paid once instead of renewed. With a Stripe TEST key, the page and the
 * review say «Testmodus».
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
  const o = dict.organisations;
  const tag = LOCALE_TAGS[locale];

  const session = authEnabled ? await auth() : null;
  const actorId = session?.actorId ?? null;
  const pass = actorId ? await entitlementOf(actorId).catch(() => null) : null;
  // A subscription that still renews or still gives access: said in its own words, and no pass is sold on top of it (`startCheckout`).
  const plan = actorId ? await plusStanding(actorId).catch(() => null) : null;
  const subscribed = plan && holdsSubscription(plan.standing) ? plan : null;
  const env = await payEnv();
  const offer = plansOffer(env);
  const subs = subscriptionOffer(env);
  const limits = caps();
  // Plus and Max without a Stripe account: paid once, on OrangeCat (`lib/pay/orangecat-plans.ts`).
  // WHAT IS SOLD is said to everybody the same; WHO CAN BUY IT is the sales switch's answer, and the owner's before it.
  const onOrangeCat = !subs.payable && orangeCatOpen(env, true);
  const buyable = subs.payable || (onOrangeCat && orangeCatOpen(env, actorId ? await callerIsOwner() : false));
  const oc = t.orangecat;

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
        return benefit.serverVoice ? t.freeVoice : t.freeVoiceOnly;
    }
  };
  // Plus and Max: one shape, every number from the tier's effective caps (`plan-cards.ts`).
  const paidWords = (tier: "plus" | "max", benefit: PaidBenefit): string => {
    switch (benefit.id) {
      case "questions":
        return fill(t.freeQuestions, { n: number.format(benefit.n) });
      case "noLimit":
        return t.freeNoLimit;
      case "voice":
        return fill(t.paidVoice, { n: number.format(benefit.minutes) });
      case "dictation":
        return fill(t.paidDictation, { n: number.format(benefit.n), free: number.format(benefit.freeDaily) });
      case "review":
        return benefit.days === 7 ? t.paidReviewWeekly : fill(t.paidReview, { n: number.format(benefit.days) });
      case "model":
        return tier === "max" ? m.model : t.passModel;
      case "recordings":
        return m.recordings;
      case "below":
        return tier === "max" ? m.plusAll : t.passFree;
    }
  };
  const plusBenefits = paidBenefits("plus", process.env, { model: passModelConfigured(env), voice: serverVoiceConfigured() }).map((b) => paidWords("plus", b));
  const maxList = paidBenefits("max", process.env, { model: maxModelConfigured(env), recordings: NATIVE_RECORDINGS_EXIST, voice: serverVoiceConfigured() }).map((b) => paidWords("max", b));

  const planPath = href(locale, "plans");
  const methods = signInMethods(process.env, mailConfigured());

  // ── Plus and Max, as the picker shows them ─────────────────────────────
  const payOff = buyable ? null : { title: t.payOffTitle, body: t.payOffBody };
  function viewOf(offered: TierOffer | undefined, cancel: string): SubscriptionView {
    if (!offered) return { on: false, soonPrice: p.soonPrice };
    const { month, year, yearPerMonth, savePercent, intro } = offered.pricing;
    const periods = [];
    // Yearly first: it is the price the page opens on (owner, 2026-12-06).
    if (year && yearPerMonth) {
      const saving = yearSaving(month?.amount, year.amount) ?? savePercent;
      periods.push({
        id: "year",
        label: onOrangeCat ? t.year : p.yearly,
        // The monthly equivalent large, the year's total under it (owner, 2026-12-06).
        price: chf(yearPerMonth.amount),
        per: p.perMonth,
        detail: fill(t.yearTotal, { price: chf(year.amount) }),
        ...(saving !== null ? { badge: fill(t.save, { percent: String(saving) }) } : {}),
      });
    }
    if (month) {
      periods.push({
        id: "month",
        label: onOrangeCat ? t.month : p.monthly,
        price: chf(month.amount),
        per: p.perMonth,
        ...(intro && !onOrangeCat
          ? {
              highlight: fill(intro.months === 1 ? p.introOne : p.introMany, { months: String(intro.months), price: chf(intro.amount.amount) }),
              detail: fill(p.thenMonth, { price: chf(month.amount) }),
            }
          : {}),
      });
    }
    const fine = onOrangeCat ? [oc.fineOnce, oc.finePay] : [p.fineRenew, cancel, p.finePrice];
    if (intro && month && !onOrangeCat) fine.splice(1, 0, fill(p.fineIntro, { months: String(intro.months), price: chf(month.amount) }));
    return { on: true, periods, defaultPeriod: periods[0]?.id ?? "month", fine, buyable, ...(onOrangeCat && !subscribed ? { extend: oc.extend } : {}) };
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
    if (onOrangeCat && overlap?.kind !== "subscription") {
      return {
        tier,
        summary: {
          name: fill(interval === "month" ? oc.nameMonth : oc.nameYear, { plan: tier === "max" ? m.name : p.name }),
          price: chf(price.amount),
          per: interval === "month" ? oc.perMonth : oc.perYear,
          tax: r.tax,
        },
        notes: [
          ...(overlap ? [{ id: "add", icon: "+", title: oc.addTitle, line: fill(oc.addLine, { date: formatDate(overlap.until, locale) }) }] : []),
          { id: "once", icon: "1", title: oc.onceTitle, line: interval === "month" ? oc.onceMonth : oc.onceYear },
          { id: "orangecat", icon: "CHF", title: oc.payTitle, line: oc.payLine, more: oc.payMore, link: { href: `${href(locale, "privacy")}#passPayments`, label: r.privacyLink } },
        ],
        account: email ? { label: r.accountLabel, value: email, hint: tier === "max" ? mr.accountHint : r.accountHint } : null,
        termRenew: r.termRenew,
        reminders,
        // Somebody who cannot buy yet is told so instead of being given a button that fails.
        overlap: payOff ? { ...payOff, manageable: false } : null,
      };
    }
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
  const returnTo = join === "free" ? joinedHome(locale) : joinPlan && join === joinPlan ? `${planPath}?review=${joinPlan}#review` : `${planPath}?buy=${join}`;

  // Plus for 30 days costs less than the 30-day pass that gives the same: with one on sale, the other is not announced.
  const plansAreOnce = onOrangeCat && !offer.on;

  // The one-time pass, in Bitcoin (or in francs where only that is priced): a
  // single payment that never renews. Back from sign-up with `?buy=` starts it.
  const buying = offer.on && isPeriod(query.buy) && offer.periods.some((o) => o.id === query.buy) && actorId ? query.buy : null;

  // A code can be redeemed wherever a pass can be held and somebody can sign in.
  const codes = passesEnabled() && authEnabled;
  const vendors = BYOK_VENDORS.map((v) => v.label).join(", ");

  // ── The plan this person holds, and the table that compares the three ──
  const facts = actorId ? await planFactsOf(actorId) : null;
  const held = facts ? resolvePlan({ ...facts, ownKey: false }).kind : null;
  // Whoever has a seat is told first that there is nothing to buy; the plans stay below, for afterwards.
  const seat = orgWords(locale).course;
  const team = held === "team" && facts?.org ? { included: seat.included, body: fill(seat.includedBody, { org: facts.org }) } : null;
  const current: PlanId | null = held === "free" || held === "plus" || held === "max" ? held : null;
  const rules = dbConfigured() ? await currentRules((await pageCourseData()).course.id).catch(() => DEFAULT_RULEBOOK) : DEFAULT_RULEBOOK;
  const c = t.compare;
  const cellWords = (cell: Cell): CompareCell => {
    const n = (value: number) => number.format(value);
    switch (cell.kind) {
      case "yes":
        return { text: c.yes, tone: "yes" };
      case "no":
        return { text: c.no, tone: "no" };
      case "perDay":
        return { text: fill(c.perDay, { n: n(cell.n) }), tone: "value" };
      case "perBlock":
        return { text: fill(c.perBlock, { n: n(cell.n) }), tone: "value" };
      case "minutes":
        return { text: fill(c.minutes, { n: n(cell.n) }), tone: "value" };
      case "everyDays":
        return { text: cell.days === 7 ? c.weekly : fill(c.everyDays, { n: n(cell.days) }), tone: "value" };
      case "browserVoice":
        return { text: c.browserVoice, tone: "value" };
      case "dailyAllowance":
        return { text: c.dailyAllowance, tone: "value" };
      case "times":
        return { text: fill(c.times, { n: n(cell.factor) }), tone: "value" };
      case "uncounted":
        return { text: c.uncounted, tone: "value" };
    }
  };
  const rows = compareRows(process.env, {
    plusModel: passModelConfigured(env),
    maxModel: maxModelConfigured(env),
    recordings: NATIVE_RECORDINGS_EXIST,
    serverVoice: serverVoiceConfigured(),
    freeDictationDaily: limits.freeDictationDaily,
    stammtischFactor: rules.unlock.paidFactor,
  }).map((row) => ({
    id: row.id,
    label: c.rows[row.id],
    cells: [cellWords(row.cells.free), cellWords(row.cells.plus), cellWords(row.cells.max)] as [CompareCell, CompareCell, CompareCell],
  }));

  const plusWords: TierWords = {
    name: p.name,
    tagline: onOrangeCat ? oc.plusTagline : p.tagline,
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
      <FunnelView step="plans_view" />
      {!reviewData && <PageHeader title={team ? team.included : t.headline} lead={team ? team.body : t.lead} measure="24ch" />}

      {reviewData && review ? (
        <Section id="review">
          {testMode}
          <PlusReview
            locale={locale}
            plan={review}
            rail={onOrangeCat ? "orangecat" : "stripe"}
            words={{
              step: p.review.step,
              title: p.review.title,
              termRenew: reviewData.termRenew,
              termReminders: p.review.termReminders,
              requiredHint: p.review.requiredHint,
              confirm: onOrangeCat ? oc.confirm : p.review.confirm,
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
            billing={t.billing}
          />
        </Section>
      ) : (
        <Section>
          {isActive(pass) && pass && (
            <p role="status" className="mx-auto mb-8 max-w-[34rem] border-l-2 border-border-strong pl-4 leading-relaxed text-fg-primary">
              {subscribed
                ? standingLine(subscribed.tier === "max" ? m.manage : p.manage, subscribed.standing, (date) => formatDate(date, locale))
                : isSubscriptionPlan(pass.planId)
                  ? fill(oc.active, { plan: pass.planId.startsWith("max-") ? m.name : p.name, date: formatDate(pass.expiresAt, locale) })
                  : pass.planId === TEAM_PLAN_ID
                    ? `${planWordsOf(dict).team}, ${fill(dict.auth.plan.until, { date: formatDate(pass.expiresAt, locale) })}`
                  : fill(t.passActive, { date: formatDate(pass.expiresAt, locale) })}
            </p>
          )}
          {testMode}

          <PlansView
            locale={locale}
            label={p.periodsLabel}
            plus={plusView}
            plusWords={plusWords}
            max={maxView}
            maxWords={maxTierWords}
            notifyWords={{
              soonButton: t.soonButton,
              soonLead: t.soonLead, roadmap: { href: `${href(locale, "roadmap")}#step-paid-plans`, label: t.soonRoadmap },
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
              benefits: freeBenefits(limits, { voice: serverVoiceConfigured() }).map(words),
              href: actorId ? href(locale, "chat") : `${planPath}?join=free#join`,
              label: actorId ? t.freeCtaIn : t.freeCtaOut,
            }}
            paths={{ plus: nextFor("plus"), max: nextFor("max") }}
            current={current}
            yourPlan={dict.auth.plan.caption}
            vibes={t.vibes}
            cancelAnytime={onOrangeCat ? oc.under : t.cancelAnytime}
            alwaysFree={t.alwaysFree}
            once={plansAreOnce ? null : { line: fill(t.passLine, { month: chf(PASS_LIST_PRICE.month), year: chf(PASS_LIST_PRICE.year) }), label: t.passLink, href: "#once" }}
            every={{ title: t.everyTitle, items: t.every }}
            compare={{ title: c.title, lead: c.lead, feature: c.feature, note: c.note, plans: [t.freeName, p.name, m.name], rows }}
            otherTitle={t.otherTitle}
            otherLead={t.otherLead}
            other={[
              {
                id: "key",
                tier: {
                  name: t.keyTitle,
                  tagline: t.keyTagline,
                  price: chf(0),
                  per: t.keyPer,
                  benefits: [t.keyNoLimit, fill(t.keyVendors, { vendors }), t.keyBrowser],
                  href: `${href(locale, "settings")}#model`,
                  label: t.keyLink,
                },
              },
              {
                id: "organisations",
                tier: {
                  name: t.orgName,
                  tagline: t.orgTagline,
                  price: t.orgPrice,
                  benefits: [t.orgPasses, t.orgPilot],
                  href: `${href(locale, "organisations")}#pilot`,
                  label: t.orgCta,
                },
              },
            ]}
          >
          {/* The one-time pass: said with its price, sold only while a checkout can be opened; not beside plans that are themselves paid once. */}
            {!plansAreOnce && <div id="once" className="mt-10 max-w-[34rem] scroll-mt-anchor border-t border-border-subtle pt-6" data-plans="once">
              <h2 className="m-0 font-heading text-lg font-semibold text-fg-primary">{t.onceTitle}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{t.onceLead}</p>
              {!offer.on && (
                <div className="mt-4 flex flex-col gap-4" data-once="soon">
                  <ul className="m-0 grid list-none grid-cols-safe gap-3 p-0 sm:grid-cols-2">
                    {PERIODS.map((period) => (
                      <li key={period} className="flex min-w-0 flex-col gap-1 rounded-control border border-border-subtle p-4">
                        <p className="m-0 text-sm font-medium text-fg-secondary">{period === "year" ? t.year : t.month}</p>
                        <p className="m-0 font-heading text-2xl font-semibold text-fg-primary">{chf(PASS_LIST_PRICE[period])}</p>
                      </li>
                    ))}
                  </ul>
                  <Notify
                    locale={locale}
                    words={{ soonButton: t.soonButton, soonLead: t.soonLead, roadmap: { href: `${href(locale, "roadmap")}#step-paid-plans`, label: t.soonRoadmap }, emailLabel: t.emailLabel, notifyButton: t.notifyButton, notifyDone: t.notifyDone, notifyFailed: t.notifyFailed, soonFine: t.soonFine }}
                  />
                </div>
              )}
              <ul className="m-0 mt-4 grid list-none grid-cols-safe gap-3 p-0 sm:grid-cols-2">
                {(offer.on ? offer.periods : []).map((o) => (
                  <li key={o.id} className="flex min-w-0 flex-col gap-2 rounded-control border border-border-subtle p-4" data-once={o.id}>
                    <p className="m-0 text-sm font-medium text-fg-secondary">{o.id === "year" ? t.year : t.month}</p>
                    <p className="m-0 font-heading text-2xl font-semibold text-fg-primary">{money(o.price)}</p>
                    <p className="m-0 text-sm text-fg-secondary">{o.rail === "card" ? t.payCard : t.payBitcoin}</p>
                    {subscribed ? (
                      <p className="m-0 text-sm leading-relaxed text-fg-secondary" data-once="subscribed">
                        {t.onceSubscribed}
                      </p>
                    ) : actorId ? (
                      <BuyPass
                        plan={o.id}
                        rail={o.rail}
                        locale={locale}
                        label={t.passBuy}
                        busyLabel={t.starting}
                        failed={t.passFailed}
                        primary={false}
                        autoStart={buying === o.id}
                        billing={t.billing}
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
              <p className="mb-0 mt-5">
                <Link href={href(locale, "gift")} prefetch={false} className="inline-flex min-h-11 items-center text-base font-medium text-link underline underline-offset-4 hover:text-accent" data-plans="gift-link">
                  {t.giftLink} →
                </Link>
              </p>
            </div>}

          </PlansView>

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
                    initial={typeof query.gift === "string" ? query.gift.slice(0, 40) : ""}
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
                    href={signInPath(typeof query.gift === "string" ? `${planPath}?code=1&gift=${encodeURIComponent(query.gift.slice(0, 40))}` : `${planPath}?code=1`)}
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

      {/*
        FOR A TEAM, said on the page where prices are (walk as a training
        lead, 2026-12-17): the card above says «Talk to us» and nothing about
        seats or a pilot, and a buyer who reads plans to compare left without
        either. Who it is for, what the pilot includes, how a team gets
        passes, then the same one door as `/organisations`. No amount: none is
        set for organisations (`DECISION_FAQ`), and no copy names a franc.
        Its words are `organisations.*`, written without «du» or «Sie», so
        this block sits in a «du» page without mixing the two.
      */}
      {!reviewData && (
        <Section id="organisations">
          <div className="grid grid-cols-safe gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12" data-plans="organisations">
            <div className="min-w-0">
              <p className="kicker m-0">{dict.nav.organisations}</p>
              <h2 className="mb-0 mt-3 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">{o.plansTitle}</h2>
              <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{o.plansFor}</p>
            </div>
            <div className="min-w-0">
              <dl className="m-0 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
                {[
                  { term: o.pilotLabel, body: o.plansPilot },
                  { term: t.orgPasses, body: o.plansPasses },
                ].map((row) => (
                  <div key={row.term} className="py-5">
                    <dt className="font-heading text-lg font-semibold leading-snug text-fg-primary">{row.term}</dt>
                    <dd className="m-0 mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{row.body}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href={`${href(locale, "organisations")}#pilot`} prefetch={false} className={CTA} data-plans="pilot">
                  {o.pilotCta} →
                </Link>
                <Link href={`${href(locale, "organisations")}/brief`} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                  {o.briefLink}
                </Link>
              </div>
            </div>
          </div>
        </Section>
      )}

      {join && (
        <Section id="join">
          {/* A sign-up form is on screen: the funnel's `signup_view`, as on the sign-up page. */}
          <FunnelView step="signup_view" />
          <div className="mx-auto max-w-md">
            <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">
              {join === "free" ? authLabels(locale).createAccount : joinPlan ? (joinPlan.startsWith("max-") ? m.joinTitle : p.joinTitle) : t.joinTitle}
            </h2>
            {/* «You come straight back here to pay» is for a pass or a plan; the free account pays nothing. */}
            <p className="mb-6 mt-2 leading-relaxed text-fg-secondary">{join === "free" ? t.joinLeadFree : t.joinLead}</p>
            {authStatus().ready ? (
              <HeidiSignUp
                labels={authLabels(locale)}
                methods={methods}
                next={returnTo}
                signUpPath={href(locale, "sign-up")}
                moreWays={dict.auth.moreWays}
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
