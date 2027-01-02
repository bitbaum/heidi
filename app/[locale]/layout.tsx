import { chromeWords } from "@/lib/i18n/chrome-words";
import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import "../globals.css";
// The fleet's cross-product layout grammar (opt-in `bb-*` classes, no brand).
import "@bitbaum/design-tokens/composition.css";
// The header, its menus and the footer (`shell/site-header.tsx`, `shell/site-footer.tsx`);
// their look is the `--sk-*` tokens in globals.css.
import "@bitbaum/sitekit/styles.css";
// Self-hosted faces from @bitbaum/design-tokens: no build fetches a font, and
// every device draws the same letters (see the note on --font-sans).
import { ibmPlexMono, inter } from "../fonts";
import { auth, authEnabled } from "@/lib/auth";
import { DEFAULT_LOCALE, LOCALES, LOCALE_NAMES, LOCALE_TAGS, isLocale, localeDirection, type Locale } from "@/lib/i18n/locales";
import { ASSISTANT_NAME, SITE_URL } from "@/lib/config/site";
import { pageMetadata } from "@/lib/config/seo";
import { BAR_COLOURS, THEME_SCRIPT } from "@/lib/browser/theme";
import { ZOD_JITLESS_SCRIPT } from "@/lib/browser/zod-jitless";
import { SiteHeader } from "./_components/shell/site-header";
import { AccountControl } from "./_components/shell/account-control";
import { SiteFooter } from "./_components/shell/site-footer";
import { PhoneFeedbackPlace } from "./_components/shell/feedback-link";
import { PhoneTabs, PhoneTop } from "./_components/shell/phone-frame";
import { ChatDock } from "./_components/chat/dock";
import { ReturnScroll } from "./_components/session/links";
import { ROUTES } from "@/lib/i18n/routes";
import { courseOptions } from "@/lib/course/choice";
import { dbConfigured } from "@/lib/db";
import { seatCourse } from "@/lib/domain/orgs/start";
import { deviceNamesCourse, pageCourseData, pageDictionary, requestAccess } from "@/lib/course/request";
import { courseOffers, unoffered } from "@/lib/course/offers";
import { courseLean, startLean } from "@/lib/course/lean";
import { courseDictionary } from "@/lib/course/words";
import { COURSE_ATTRIBUTE } from "@/lib/course/current";
import { offered, type CourseId } from "@/lib/course/registry";
import { CourseProvider } from "./_components/course/course-provider";
import { CourseAsk } from "./_components/course/course-ask";
import { CourseChip } from "./_components/course/course-chip";
import { CourseMenuProvider } from "./_components/course/course-menu";
import { SyncRunner } from "./_components/sync/sync-runner";
import { SessionMonitor } from "./_components/shell/session-monitor";
import { ShellWordsProvider } from "./_components/shell/shell-words";
import { shellWords } from "@/lib/i18n/shell-words";

/**
 * This is the root layout. There is deliberately no `app/layout.tsx`: `<html
 * lang>` has to carry the actual language of the page, and a layout above the
 * locale segment cannot know it. Middleware sends every non-localised path
 * here, so nothing renders outside a locale.
 */

/**
 * `resizes-content`: on Android the on-screen keyboard shrinks the layout, so
 * `dvh` and a full-height chat end above the keyboard instead of under it.
 * iOS ignores the key; `use-keyboard-viewport.ts` covers it there.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  // The page runs to the edges of the glass; the frame and every pinned bar keep clear of them (`env(safe-area-inset-*)`).
  viewportFit: "cover",
  // The bar a phone paints above the page (the installed app's status bar, the browser's toolbar) is the page's own
  // colour, light or dark with the device; a reader's own choice of theme repaints it (`lib/browser/theme.ts`).
  themeColor: BAR_COLOURS,
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  // The tab says what THIS visitor is learning: it read «understand Swiss German» over an English course. A crawler
  // carries no course and gets the deployment's, as before; so do the share tags below (`pageMetadata`).
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);

  // The locale home's own tags. Every page below replaces them through the
  // same helper with its own path: see `lib/config/seo.ts` for why a page that
  // sets none of them must not inherit these.
  return {
    ...pageMetadata(raw, ""),
    title: { default: dict.meta.title, template: `%s · ${ASSISTANT_NAME}` },
    metadataBase: new URL(SITE_URL),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  // The request's course (A06). With `HEIDI_MULTI_COURSE` off and no preview
  // pass (`requestAccess`) there is one course: no attribute, no menu, no question.
  const access = await requestAccess();
  const multi = access.multi;
  const options = multi ? courseOptions(locale, true, access.courses) : [];
  const course = await pageCourseData();
  const dict = courseDictionary(locale, course.course, course.situations);
  // The menu's pages this course has nothing on yet (its grammar, its customs) stay out of it.
  const hidden = unoffered(courseOffers(course));
  // Only the course question needs it, and only with the switch on, where the
  // page is dynamic anyway: `auth()` is one read per request, shared with the header.
  const actorId = multi && authEnabled ? (await auth())?.actorId : undefined;
  const signedIn = Boolean(actorId);
  // Read only for a device that has not chosen yet: every other page costs no query.
  let seat: CourseId | null = null;
  if (actorId && dbConfigured() && !(await deviceNamesCourse())) {
    const { orgs } = await import("@/lib/domain/orgs/store");
    seat = seatCourse(await orgs.of(actorId).catch(() => []), course.course.id, options.map((o) => o.id));
  }

  return (
    <html
      lang={LOCALE_TAGS[locale]}
      dir={localeDirection(locale)}
      /**
       * The Loki feedback launcher is drawn BY THE PAGE: an entry in the
       * footer and in the menu sheet (`feedback-link.tsx`, the widget's
       * `data-fc-place="host"` contract), so nothing floats over the text.
       *
       * `tab` here is only the fallback for the one screen with no footer,
       * the full-screen chat: the widget's own default there is a corner
       * pill, which lies on the composer. Set only when the widget is.
       */
      data-fc-place={process.env.NEXT_PUBLIC_FC_WIDGET_TOKEN ? "tab" : undefined}
      /** The course the page is in, for code in the browser that is handed no course (`course/current.ts`). */
      {...(multi ? { [COURSE_ATTRIBUTE]: course.course.id } : {})}
      /**
       * Because the script below deliberately changes this element before
       * React ever sees it.
       *
       * The server cannot know the reader's theme — it is in their browser —
       * so the server renders `<html>` bare and the pre-paint script stamps
       * `data-theme` on it. React then hydrates, finds an attribute it did not
       * write, and reports a mismatch. The attribute is correct; React's
       * expectation is what is wrong.
       *
       * This is NOT a blanket silencer. React applies it to THIS element's own
       * attributes and one level deep, not to the tree — so a real mismatch
       * inside the page still fails loudly. It is the documented way to do
       * exactly this, and the alternative is to render nothing until an effect
       * runs, which is the flash the script exists to prevent.
       */
      className={`${inter.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        {/* A course still being written, previewed on this site (A06): never
            indexed. Crawlers send no course cookie, so what they index is the
            deployment's own course; this covers a preview link shared on. */}
        {!offered(course.course) && <meta name="robots" content="noindex, nofollow" />}
        {/*
          The reader's theme, stamped BEFORE anything is painted.

          `globals.css` has carried a full dark palette since the retheme,
          guarded on `data-theme` — and nothing ever set that attribute, so the
          palette was unreachable. This is what makes it reachable.

          An inline script rather than an effect, and first in the body rather
          than anywhere else, because an effect runs after the first paint: a
          reader who chose dark would watch a white page flash to black on
          every single navigation. That defect is worse than having no toggle.

          `dangerouslySetInnerHTML` is the only way to emit an inline script
          from React, and what goes in is generated from constants in
          `lib/browser/theme.ts` — no interpolated user input, nothing that
          could come from a request.
        */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Before any bundle: zod must not probe for eval (lib/browser/zod-jitless.ts). */}
        <script dangerouslySetInnerHTML={{ __html: ZOD_JITLESS_SCRIPT }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        >
          {dict.nav.skipToContent}
        </a>

        <CourseProvider course={course.course.id}>
        <CourseMenuProvider current={course.course.id} courses={options} locale={locale} languageLabel={dict.settings.languageTitle} t={dict.settings.course}>
          <SiteHeader
            locale={locale}
            dict={chromeWords(dict)}
            account={<AccountControl locale={locale} dict={dict} />}
            courses={multi ? { current: course.course.id, options } : undefined}
            hidden={hidden}
          />

          {/* The phone's own frame, below 48rem (`lib/phone/frame.ts`): the way back here, five buttons at the foot. */}
          <PhoneTop
            locale={locale}
            back={dict.phone.back}
            // What the learner is learning, on the five main screens of a phone, which have no header to say it.
            course={options.length > 1 ? <CourseChip languageLabel={dict.settings.languageTitle} asked={!signedIn && !(await deviceNamesCourse())} t={dict.settings.course} /> : undefined}
            names={{ ...Object.fromEntries(ROUTES.filter((r) => r.segment).map((r) => [r.segment, dict.nav[r.key]])), practice: dict.phone.practise, together: dict.nav.groupTogether, me: dict.phone.me, "manage/more": dict.shell.more }}
          />

          <main id="main" className="flex-1">
            {/* The words of this segment's error, loading and 404 screens, which
                cannot read the dictionary themselves (`shell-words.tsx`). */}
            <ShellWordsProvider words={shellWords(dict)}>
              {children}
            </ShellWordsProvider>
          </main>

          <SiteFooter locale={locale} dict={dict} endonym={course.display.endonym} hidden={hidden} />

          <PhoneFeedbackPlace />
          <PhoneTabs locale={locale} label={dict.nav.menu} words={{ today: dict.phone.today, practise: dict.phone.practise, heidi: ASSISTANT_NAME, together: dict.nav.groupTogether, me: dict.phone.me }} />

          {/* Heidi, reachable from every page — see the dock rule in globals.css. */}
          <ChatDock locale={locale} dict={chromeWords(dict)} practisable={course.pool.practisable} lean={startLean(courseLean(course))} />
          {/* Where a closed session returns the page to — see `session/origin.ts`. */}
          <ReturnScroll />

          {/* Progress sync between devices. Renders nothing, and does nothing at
              all unless the learner switched it on in settings. */}
          <SyncRunner />
          <SessionMonitor signedIn={signedIn} />

          {/* «Which language do you want to learn?», once per device, when the site teaches more than one. */}
          {multi && <Suspense fallback={null}><CourseAsk current={course.course.id} courses={options} signedIn={signedIn} seat={seat} language={LOCALE_NAMES[locale]} t={dict.settings.course} /></Suspense>}
        </CourseMenuProvider>
        </CourseProvider>

        {/* The Loki feedback widget. The owner looks at their own site,
            points at what they do not like, and an agent changes it. Env-gated,
            so a local run and a fork carry no widget at all. */}
        {process.env.NEXT_PUBLIC_FC_WIDGET_TOKEN && (
          <Script
            src="https://loki.orangecat.ch/widget.js"
            // lazyOnload, not afterInteractive. This is a THIRD-PARTY origin:
            // it costs its own DNS, TCP and TLS handshake before it sends a
            // byte, and measured on a real (slow) connection it was the single
            // slowest request on the page at 4,766ms — while the page itself
            // was still fetching what it needs. Nothing about a feedback
            // launcher is urgent; it belongs after the page is idle.
            strategy="lazyOnload"
            // No data-fc-bottom. It used to lift Loki ABOVE Heidi's own
            // "Practise / Ask Heidi" button — two assistants stacked in one
            // corner. The launcher is the edge tab everywhere now — see
            // `data-fc-place` on <html> above.
            data-fc-project={process.env.NEXT_PUBLIC_FC_WIDGET_TOKEN}
          />
        )}
      </body>
    </html>
  );
}
