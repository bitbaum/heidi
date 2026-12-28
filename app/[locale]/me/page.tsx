import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { auth, authStatus } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href, WELCOME } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { planWordsOf } from "@/lib/pay/plan-badge";
import { planFactsOf } from "@/lib/pay/plan-standing";
import { PlanBadgeLive } from "../_components/plan-badge/plan-badge-live";
import { SignOutButton } from "../_components/shell/account-control";
import { AppGroup, AppRow } from "../_components/shell/app-rows";
import { FeedbackLink } from "../_components/shell/feedback-link";
import { PageHeader, Shell } from "../_components/shell/page-shell";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "me", { title: dict.phone.me, noindex: true });
}

/**
 * «Me», the phone's fifth button: who is signed in and on which plan, then
 * everything that is theirs, the way into a team or the back office for
 * whoever has one, and the pages about the product that the website keeps in its
 * footer (the legal ones among them).
 */
export default async function MePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const { nav } = dict;
  await connection();
  const accounts = authStatus().ready;
  const session = accounts ? await auth() : null;
  const actorId = session?.actorId;
  const { caller } = await import("@/lib/domain/admin/access");
  const { orgs } = await import("@/lib/domain/orgs/store");
  const [manager, facts, teams] = actorId
    ? await Promise.all([caller().catch(() => null), planFactsOf(actorId), dbConfigured() ? orgs.of(actorId).catch(() => []) : []])
    : [null, null, []];
  const led = teams.filter((org) => org.role === "admin");
  const learning = teams.filter((org) => org.role === "member");
  const name = session?.user?.name?.trim() || session?.user?.email || dict.auth.account;
  const to = (segment: string) => href(locale, segment);

  return (
    <Shell>
      <PageHeader title={actorId ? name : dict.phone.me} />
      <div className="max-w-2xl py-6 md:py-12">
        {facts ? (
          <PlanBadgeLive facts={facts} words={planWordsOf(dict)} locale={locale} upgradeHref={to("plans")} layout="row" />
        ) : (
          accounts && (
            <div data-me-signed-out>
              <p className="mb-4 max-w-measure text-base leading-relaxed text-fg-secondary">{dict.auth.whyBody}</p>
              <div className="flex flex-wrap gap-3">
                <Link href={to("sign-up")} prefetch={false} className="inline-flex min-h-12 items-center rounded-control bg-action px-5 font-semibold text-on-action">{dict.chat.guest.signUp}</Link>
                <Link href={to("sign-in")} prefetch={false} className="inline-flex min-h-12 items-center rounded-control border border-border-strong px-5 font-medium text-fg-primary">{dict.auth.signIn}</Link>
              </div>
            </div>
          )
        )}

        <div className="mt-8">
          {(manager || teams.length > 0) && (
            <AppGroup>
              {manager && <AppRow href={`/${locale}/manage`} icon="settings" title={dict.auth.manage} body={dict.auth.manageHint} />}
              {led.map((org) => <AppRow key={org.id} href={to(`org/${org.id}`)} icon="organisations" title={org.name} body={dict.org.eyebrow} />)}
              {learning.map((org) => <AppRow key={org.id} href={to(`me/course/${org.id}`)} icon="roadmap" title={orgWords(locale).course.eyebrow} body={org.name} />)}
            </AppGroup>
          )}
          <AppGroup title={nav.groupLearn}>
            <AppRow href={to("progress")} icon="roadmap" title={nav.progress} />
            <AppRow href={to("me/words")} icon="vocabulary" title={dict.saved.title} />
            <AppRow href={to("me/habits")} icon="changelog" title={dict.profile.usage.title} />
            <AppRow href={to("profile")} icon="about" title={dict.profile.title} />
            <AppRow href={to("channels")} icon="listen" title={nav.channels} />
          </AppGroup>
          <AppGroup title={nav.groupAccount}>
            <AppRow href={to("settings")} icon="settings" title={nav.settings} body={nav.blurbs.settings} />
            {actorId && <AppRow href={to("account")} icon="about" title={dict.auth.account} />}
            <AppRow href={to("plans")} icon="plans" title={nav.plans} />
            <AppRow href={to("organisations")} icon="organisations" title={nav.organisations} />
          </AppGroup>
          <AppGroup title={nav.groupAbout}>
            <AppRow href={to(WELCOME)} icon="welcome" title={nav.welcome} />
            <AppRow href={to("about")} icon="about" title={nav.about} body={nav.blurbs.aboutHub} />
            <AppRow href={to("help")} icon="chat" title={nav.help} />
            <AppRow href={to("privacy")} icon="paper" title={nav.privacy} />
            <AppRow href={to("impressum")} icon="paper" title={nav.impressum} />
          </AppGroup>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <FeedbackLink label={dict.shell.feedback} className="text-sm text-link underline underline-offset-4" />
            {actorId && <SignOutButton locale={locale} dict={dict} />}
          </div>
        </div>
      </div>
    </Shell>
  );
}
