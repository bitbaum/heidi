import type { Metadata } from "next";
import Link from "next/link";
import { auth, authEnabled, signIn } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALE_NAMES, MENU_ORDER, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { afterSignIn } from "@/lib/domain/preferences/language";
import { PageHeader, Section, Shell } from "../_components/shell/page-shell";
import { SignOutButton } from "../_components/shell/account-control";
import { DataSection } from "./data-section";
import { SyncSection } from "./sync-section";
import { SyncLine } from "../_components/profile/sync-line";
import { ModelSection } from "./model-section";
import { VoiceSection } from "./voice-section";
import { ThemeControl } from "../_components/shell/theme-control";
import { LanguageLink } from "../_components/shell/language-link";
import { PushCard } from "../_components/channels/push-card";
import { pageMetadata } from "@/lib/config/seo";
import { formatDate } from "@/lib/i18n/dates";
import { withGuestLimit } from "@/lib/i18n/allowance";
import { chatAllowance } from "@/lib/domain/chat/allowance";
import { plusStanding } from "@/lib/pay/plus";
import { standingLine } from "@/lib/pay/standing-line";
import { ManageSubscription } from "./subscription-section";
import { CourseSection } from "./course-section";
import { CourseNote } from "../_components/course/course-note";
import { courseName, explainedTo } from "@/lib/course/choice";
import { PreviewSection } from "./preview-section";
import { pageCourseData, pageDictionary, requestAccess } from "@/lib/course/request";
import { caller } from "@/lib/domain/admin/access";
import { levelNames } from "@/lib/domain/practice/levels";
import { DifficultyControl } from "../_components/session/difficulty";
import { PracticePreferences } from "../_components/session/preferences";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "settings", { title: dict.settings.title, noindex: true });
}

/**
 * Settings — which did not exist until now.
 *
 * Language was only in the header switcher, the model only behind the attach
 * button, the account only on the portal, and what is stored on the device
 * nowhere at all. Four things a person might want to change, in four
 * unrelated places, none of them called settings.
 *
 * The order is deliberate: what you can change first, what is merely true
 * about your device last.
 */
export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.settings;
  const session = authEnabled ? await auth() : null;
  // Heidi Plus or Max, when this person has ever subscribed: its state in one line, and the way to Stripe's portal (where Plus becomes Max and back).
  const plus = session?.actorId ? await plusStanding(session.actorId).catch(() => null) : null;
  const m = dict.plans.plus.manage;
  // The status line in the tier's own words; the title and the button are the same for both.
  const lines = plus?.tier === "max" ? dict.plans.max.manage : m;
  const plusLine = plus ? standingLine(lines, plus.standing, (date) => formatDate(date, locale)) : null;

  /**
   * The sections, once — used to build the index AND to title each one.
   *
   * WHY THE PAIR LIVES IN ONE PLACE. The page is six sections and 3,200 pixels
   * on a phone, one of which (the voice settings) is a third of it on its own.
   * Somebody who came to turn speech off had to scroll past language,
   * appearance and a paragraph about orthography to find it. Every section
   * already had an `id` — for links that point at one setting — and nothing
   * used them.
   *
   * Written as an object rather than two lists because the obvious version of
   * this is an index that lists six headings and a page that renders six
   * headings, which is the same information twice and drifts the first time a
   * heading is renamed. Its key order is the page order.
   */
  // A06/A13: only with several courses to choose from (HEIDI_MULTI_COURSE, or
  // this device's preview pass); otherwise the page is as it was.
  const access = await requestAccess();
  // Named as every course menu names them (`courseName`): this list printed them as stored, uncapitalised.
  const courses = access.multi ? access.courses.map((c) => ({ id: c.id, name: courseName(c, locale), status: c.status, explained: explainedTo(c.id, locale) })) : null;
  // The preview pass's switch, for an admin only (the route checks the role again).
  const admin = session?.actorId ? (await caller().catch(() => null))?.role === "admin" : false;
  // The request's course: its level names for «How hard» (A06).
  const data = await pageCourseData();
  const sections = {
    language: t.languageTitle,
    ...(courses || admin ? { course: t.course.title } : {}),
    practice: t.practiceTitle,
    appearance: t.appearanceTitle,
    voice: dict.voice.settingsTitle,
    model: t.modelTitle,
    notifications: dict.channels.notifications.title,
    account: t.accountTitle,
    privacy: t.privacyTitle,
    data: t.dataTitle,
  } as const;

  return (
    <Shell>
      {/* globals.css hides the bottom bar here: it cut the Privacy paragraph on a phone. */}
      <span data-chrome="settings" hidden />
      <PageHeader eyebrow={dict.nav.settings} title={t.title} lead={t.lead} />

      {/* Plain anchors: they work with no JavaScript, they are in the tab
          order, and the browser handles the scroll. */}
      <nav aria-label={t.title} className="border-b border-border-subtle pb-6 max-md:hidden">
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {Object.entries(sections).map(([id, title]) => (
            <li key={id} className="min-w-0">
              <a
                href={`#${id}`}
                className="inline-flex min-h-11 items-center wrap-anywhere text-sm text-link underline underline-offset-4 hover:text-accent"
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section fold id="language" title={sections.language}>
        <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.languageBody}</p>
        {/* Equal cells in an even grid, the last one across the row: a wrapping
            box of pills put «Schwiizerdütsch» and «Rumantsch» in cells as wide
            as their words, three to a row and one left over. */}
        <ul className="mt-4 grid max-w-md grid-cols-2 gap-2">
          {MENU_ORDER.map((l) => (
            <li key={l} className="min-w-0 last:odd:col-span-2">
              <LanguageLink
                language={l}
                href={href(l, "settings")}
                hrefLang={l}
                lang={l}
                aria-current={l === locale ? "true" : undefined}
                className="choice flex min-h-11 w-full items-center justify-center px-2 text-center text-sm"
              >
                {LOCALE_NAMES[l]}
              </LanguageLink>
            </li>
          ))}
        </ul>
        {/* How somebody LEARNS is not a setting of the site: their German, the
            weekly goal, the situations, the difficulty and the reminder are
            the profile on the personal page — one place, not this page too. */}
        <p className="mb-0 mt-6 max-w-measure text-base leading-relaxed text-fg-secondary">
          {t.learningMoved}{" "}
          <Link href={href(locale, "profile")} className="text-link underline underline-offset-4 hover:text-accent">
            {dict.profile.title} →
          </Link>
        </p>
      </Section>

      {(courses || admin) && (
        <Section fold id="course" title={t.course.title}>
          <div className="flex flex-col gap-6">
            {courses && <CourseSection t={t.course} courses={courses} language={LOCALE_NAMES[locale]} />}
            {/* The course this page is in comes in another language than the site's: said, with the way out. */}
            {courses && <CourseNote locale={locale} course={data.course.id} t={t.course} />}
            {admin && <PreviewSection on={access.pass} t={t.course.previewPass} />}
          </div>
        </Section>
      )}

      {/* HOW A ROUND IS SHAPED, where a person looks for it. The three rows
          were only inside «Eigene Runde zusammenstellen» on /practice, folded,
          and a learner looking under Settings for the length of a round or how
          Heidi corrects found nothing (walked as Raj, 2026-12-16). The same
          controls and the same stores as there, so the two cannot disagree. */}
      <Section fold id="practice" title={sections.practice}>
        <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.practiceBody}</p>
        <div className="mt-4 flex max-w-md flex-col gap-6" data-settings-practice>
          <DifficultyControl t={dict.practice.fresh} levels={levelNames(dict.progressBy, data.course.entry)} />
          <PracticePreferences t={dict.learning.prefs} />
        </div>
      </Section>

      {/* `id` on every section, so an answer or a link can point at the one
          setting it is about rather than at the top of the page. */}
      <Section fold id="appearance" title={sections.appearance}>
        <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.appearanceBody}</p>
        <div className="mt-4">
          <ThemeControl t={t.theme} />
        </div>
      </Section>

      {/* Above the model and below appearance: this is the setting most
          likely to be looked for, because it is the one that changes what the
          product DOES rather than how it looks. */}
      <Section fold id="voice" title={sections.voice}>
        <VoiceSection t={dict.voice} corrections={data.display.speech.dialectGate} />
      </Section>

      <Section fold id="model" title={sections.model}>
        <ModelSection t={t} model={dict.model} passHref={href(locale, "plans")} />
      </Section>

      {/* Between the model and the account: the one setting that reaches a
          phone when Heidi is closed, and the only thing it ever says is that
          a followed channel has a new video. */}
      <Section fold id="notifications" title={sections.notifications}>
        <PushCard t={dict.channels.notifications} locale={locale} signedIn={Boolean(session?.actorId)} hasChannels />
      </Section>

      <Section fold id="account" title={sections.account} anchors={["reminders", "subscription"]}>
        <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{withGuestLimit(t.accountBody, dict.auth, locale, chatAllowance())}</p>
        <div className="mt-4">
          {!authEnabled ? (
            <p className="font-mono text-sm text-fg-muted">{dict.auth.unavailable}</p>
          ) : session?.actorId ? (
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-mono text-sm text-fg-primary">
                {session.user?.name || session.user?.email || session.actorId}
              </span>
              <Link
                prefetch={false}
                href={href(locale, "account")}
                className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
              >
                {dict.auth.account}
              </Link>
              <SignOutButton locale={locale} dict={dict} />
            </div>
          ) : (
            <form
              action={async () => {
                "use server";
                await signIn("orangecat", { redirectTo: afterSignIn(href(locale, "settings")) });
              }}
            >
              <button
                type="submit"
                className="inline-flex min-h-11 items-center border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-fg-primary hover:text-surface-page"
              >
                {dict.auth.signInWith}
              </button>
            </form>
          )}
        </div>
        {/* The reminder is switched in the profile. The anchor stays: every
            reminder mail already sent links to it. */}
        {authEnabled && session?.user?.email && (
          <p id="reminders" className="mb-0 mt-6 max-w-measure scroll-mt-anchor text-base leading-relaxed text-fg-secondary">
            {t.remindersMoved}{" "}
            <Link href={href(locale, "profile")} className="text-link underline underline-offset-4 hover:text-accent">
              {dict.profile.title} →
            </Link>
          </p>
        )}
        {plusLine && plus && (
          <div id="subscription" className="mt-6 max-w-measure scroll-mt-anchor border-t border-border-subtle pt-6" data-settings="subscription">
            <h3 className="m-0 font-heading text-lg font-semibold text-fg-primary">{m.title}</h3>
            <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary" data-subscription={plus.standing.state}>
              {plusLine}
            </p>
            {plus.manageable && <ManageSubscription locale={locale} words={{ button: m.button, opening: m.opening, failedOpen: m.failedOpen }} />}
          </div>
        )}
        <Link
          href={href(locale, "plans")}
          className="mt-6 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
        >
          {dict.nav.plans}
        </Link>
      </Section>

      {/* WHERE THE PROGRESS IS KEPT. With an account it is saved with the
          account by default; «keep on this device only» is chosen here, and a
          choice somebody already made is shown as it is (it is stored in the
          browser and read as before). It used to sit on the personal page. */}
      <Section id="privacy" fold title={sections.privacy}>
        <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.privacyBody}</p>
        <div className="mt-4" data-settings="privacy">
          <SyncLine t={dict.profile.sync} signedIn={Boolean(session?.actorId)} signUpHref={authEnabled ? href(locale, "sign-up") : null} />
        </div>
        {authEnabled && <SyncSection t={dict.sync} signedIn={Boolean(session?.actorId)} />}
      </Section>

      <Section fold id="data" title={sections.data}>
        {/* What is actually here, and how to be rid of it — rather than a
            paragraph about it and a link somewhere else. The labels come from
            the privacy page's own translations, so both pages name the same
            stores the same way in all seven languages. */}
        <DataSection t={t} labels={dict.privacy.flows} />
        {/* The locale root, not `/portal`. The dashboard moved back to `/`
            when `/` and `/portal` were found to be rendering the identical
            page; the old route still answers, with a redirect, so this link
            worked and cost every reader who pressed it an extra round trip to
            a Location header. A link that is one hop from correct is the kind
            of thing that stays wrong for a year. */}
        <Link
          href={href(locale, "")}
          className="mt-6 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
        >
          {dict.nav.portal}
        </Link>
      </Section>
    </Shell>
  );
}
