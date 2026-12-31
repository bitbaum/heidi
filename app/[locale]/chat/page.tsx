import { chromeWords } from "@/lib/i18n/chrome-words";
import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { auth, authEnabled } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { explanationsInLabels } from "@/lib/i18n/explained-in-labels";
import { sharePagesOn } from "@/lib/domain/share/phrase";
import { ChatWorkspace } from "../_components/chat/workspace";
import { SignInToKeep } from "./sign-in-to-keep";
import { sceneTalk } from "./scene-talk";
import { PassWelcome } from "./pass-welcome";
import { isActive } from "@bitbaum/paykit/checkout";
import { formatDate } from "@/lib/i18n/dates";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { isSubscriptionPlan } from "@/lib/config/payments";
import { holdsSubscription, plusStanding } from "@/lib/pay/plus";
import { paidWelcome } from "@/lib/pay/standing-line";
import { endingSoon, planWordsOf, resolvePlan } from "@/lib/pay/plan-badge";
import { planFactsOf } from "@/lib/pay/plan-standing";
import { entitlementOf } from "@/lib/pay/store";
import { guidedFor } from "@/lib/variety/guided";
import { germanOrEnglish } from "@/lib/course/read-in";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { pageMetadata } from "@/lib/config/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "chat", { title: dict.chat.full.title, description: dict.meta.description });
}

/**
 * The chat, full screen.
 *
 * Signed in, the sidebar is queried HERE rather than fetched on mount: the
 * page already has the session, so the list arrives with the HTML instead of
 * after a round trip that shows an empty sidebar first. Signed out it costs no
 * query at all, because there is nothing to query — the conversation is in the
 * visitor's own browser.
 */
export default async function ChatPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ pass?: string; talk?: string; lesson?: string; checkpoint?: string }> }) {
  const { locale: raw } = await params;
  const { pass: arrived, talk, lesson, checkpoint } = await searchParams;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  // The request's course (A06): its words (the chat's examples are its own lines) and its role plays.
  const dict = await pageDictionary(locale);
  const course = await pageCourseData();
  const guided = guidedFor(course.pack);
  const talkOf = checkpoint ? null : sceneTalk(guided, lesson, dict, locale, course.course.id);
  // A role play has its own button (`SceneTalkStart`); a checkpoint's task stays in the box, to read before it is sent.
  const initialDraft = talkOf ? undefined : guided.conversationPrompt(lesson, checkpoint, germanOrEnglish(course.course.id, locale));

  const session = authEnabled ? await auth() : null;
  const actorId = session?.actorId;
  const signedIn = Boolean(actorId);
  // Back from paying: said once, and only if the pass really is active.
  const entitlement = arrived === "active" && actorId ? await entitlementOf(actorId).catch(() => null) : null;

  // Plus and Max paid once on OrangeCat do not renew, and are not told they do.
  const renews = entitlement && actorId ? await plusStanding(actorId).then((s) => holdsSubscription(s.standing), () => false) : false;
  const once = entitlement && isSubscriptionPlan(entitlement.planId) ? fill(dict.plans.orangecat.paid, { plan: entitlement.planId.startsWith("max-") ? dict.plans.max.name : dict.plans.plus.name }) : dict.plans.welcome;

  // A plan paid once ends without a word otherwise: said in its last days.
  const plan = actorId && !entitlement ? resolvePlan({ ...(await planFactsOf(actorId)), ownKey: false }) : null;
  const ends = plan ? endingSoon(plan) : null;

  return (
    <>
    {plan && ends && (
      <PassWelcome
        message={fill(dict.plans.orangecat.ending, { plan: planWordsOf(dict)[plan.kind === "own-key" ? "ownKey" : plan.kind], date: formatDate(ends, locale) })}
        dismiss={dict.plans.dismiss}
        extend={{ href: href(locale, "plans"), label: dict.plans.orangecat.extend }}
      />
    )}
    {entitlement && isActive(entitlement) && (
      <PassWelcome
        message={fill(paidWelcome(entitlement.planId, { pass: once, plus: dict.plans.plus.paid, max: dict.plans.max.paid }, renews), {
          date: formatDate(entitlement.expiresAt, locale),
        })}
        dismiss={dict.plans.dismiss}
      />
    )}
    <ChatWorkspace
      sharePages={sharePagesOn()}
      // A different conversation is a different component: `key` resets the
      // draft seed, the composer and the transport in one move, which an
      // effect synchronising four pieces of state could only approximate.
      //
      // Fresh per request, not a constant. The first message moves the address
      // to /chat/<id> with `replaceState`, so the tree on screen is still THIS
      // page's; a constant key meant the header's "Chat" link re-rendered it
      // in place and showed the conversation just left — and the next message
      // went into it.
      key={randomUUID()}
      locale={locale}
      dict={chromeWords(dict)}
      explanationsIn={explanationsInLabels()}
      signedIn={signedIn}
      // «Talk with Heidi», the entry on Home: a conversation at the learner's level (`conversePrompt`).
      converse={talk === "1" || Boolean(initialDraft) || talkOf !== null}
      scene={talkOf}
      initialDraft={initialDraft}
      signInSlot={authEnabled ? <SignInToKeep locale={locale} label={dict.chat.full.signInToKeep} /> : null}
    />
    </>
  );
}
