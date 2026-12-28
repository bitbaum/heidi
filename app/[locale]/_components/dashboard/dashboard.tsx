import Link from "next/link";
import { auth, authEnabled, signIn } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { SituationList } from "../situations/situation-list";
import { situationKit } from "../situations/situation-kit";
import { type Locale } from "@/lib/i18n/locales";
import { href, WELCOME } from "@/lib/i18n/routes";
import { RowLink, RowList } from "../shared/rows";
import { afterSignIn } from "@/lib/domain/preferences/language";
import { AppGroup, AppRow } from "../shell/app-rows";
import { Shell } from "../shell/page-shell";
import { courseLinks } from "@/lib/domain/orgs/course-links";
import { formatDate } from "@/lib/i18n/dates";
import { CourseNext } from "../organisations/course-card";
import { orgWords } from "@/lib/i18n/dictionaries/org-course";
import { GroupList } from "../groups/group-list";
import { FocusPanel } from "./focus-panel";
import { PatternsPanel } from "../vocabulary/patterns-panel";
import { MasteredPanel } from "./mastered-panel";
import { RecentConversations } from "./recent-conversations";
import { dbConfigured } from "@/lib/db";
import { groupsFor } from "@/lib/domain/groups/store";
import { conversationsFor } from "@/lib/domain/conversations/store";
import { GuidedPathSection } from "../profile/guided-path-section";
import { TodayPanel } from "./today-panel";
import { MoreSection } from "./more-section";
import { HabitsPart, WordsPart } from "./parts";
import { ChannelsPanel } from "../channels/channels-panel";
import { recentVideosFor } from "@/lib/channels/store";
import { ProgressBy } from "./progress-by";
import { ProfileCard } from "../profile/card";
import { profileKit } from "../profile/profile-kit";
import { NextActionSection } from "../next/next-action-section";
import { PracticeBuilder } from "../practice/practice-builder";
import { builderTargets } from "../practice/builder-data";
import { WelcomeCard } from "./welcome-card";
import { chatAllowance } from "@/lib/domain/chat/allowance";
import { allowanceWords, withGuestLimit } from "@/lib/i18n/allowance";

/**
 * The learner's own page, wherever it is rendered.
 *
 * Lifted out of `/portal` so that `/` can render it too. Signed in, the locale
 * root IS this — George's framing: "once we build dashboard, start could be
 * dashboard, otherwise it is a public page."
 *
 * A COMPONENT, NOT A REWRITE. The first attempt at "different page, same
 * address" was a middleware rewrite, and it took production down for every
 * signed-in visitor: `nextUrl.clone()` inherits the external protocol behind
 * Caddy, so Next dialled TLS at an http socket. Nothing in the test suite
 * could see it, because the failure needs a real reverse proxy. Deciding in
 * the PAGE reconstructs no URL and guesses no protocol.
 */

export async function Dashboard({ locale, joined = false }: { locale: Locale; joined?: boolean }) {
  // The request's course (A06).
  const data = await pageCourseData();
  const { domains: DOMAINS } = data;
  const scenes = DOMAINS.flatMap((domain) =>
    domain.scenes.map((scene) => ({
      id: scene.id,
      title: getDictionary(locale).situations.scenes[scene.id as keyof ReturnType<typeof getDictionary>["situations"]["scenes"]]?.title ?? scene.id,
    })),
  );
  const dict = await pageDictionary(locale);
  const t = dict.auth;
  const session = authEnabled ? await auth() : null;
  const signedIn = Boolean(session?.actorId);

  // Queried here rather than fetched on mount: the page already has the
  // session, and a signed-out visitor costs no query at all. In parallel,
  // because neither answer depends on the other and this page is now the
  // signed-in landing surface — two round trips in series would be felt.
  const { orgs } = await import("@/lib/domain/orgs/store");
  const [groups, conversations, videos, seats] = signedIn && dbConfigured()
    ? await Promise.all([groupsFor(session!.actorId!), conversationsFor(session!.actorId!), recentVideosFor(session!.actorId!, 8), orgs.of(session!.actorId!).catch(() => [])])
    : [[], [], [], []];
  const learning = seats.filter((org) => org.role === "member");
  // While a team's course has a step to take, it is THE step of this page. Waiting for the second check or done, the general one is back.
  const current = await courseWithStep(learning, session?.actorId ?? null);

  const resumable = signedIn && conversations.length > 0;
  const allowance = chatAllowance();
  const kit = situationKit(locale, data);

  return (
    <>
      {/* NO PHOTO STRIP. A third of a phone's screen said «Mein Bereich» on
          a faded lake, then «Dein nächster Schritt», then the step: three
          headings before anything to do (owner, from a phone, 2026-12-16).
          The page's name is for screen readers; the step is the first thing seen. */}
      <h1 className="sr-only">{t.portalTitle}</h1>
    <Shell>
      {/*
        THREE QUESTIONS, IN THIS ORDER, and everything else behind one «Mehr»:

          «Was mache ich heute?»   one due line and ONE filled button
          «Wo stehe ich?»          the course as a few rows, from real counts
          «Nutze ich Heidi gut?»   the weeks against their own goal, and one
                                   observation with one thing to do

        then «Dein Profil»: how this learner learns, each answer changed in
        place. The weekly goal, the situations, the warm-up and where progress
        is kept all lived under «Mehr» as separate cards; they are rows of the
        profile now, so there is one place for them.

        It was eleven sections in one column, every list in full on every
        visit — twenty-nine word cards, twenty situations of which seventeen
        said "not started" — and it was reported from a phone as overwhelming.
        The lists are all still under «Mehr», in the order they had.

        The gap between blocks is set HERE, once. Panels carry no outer margin.
      */}
      <div className="flex flex-col gap-10 pb-12 pt-6 sm:gap-16 md:pt-12">
        {/* ONE NEXT ACTION (L01): capability, about how long, and why; free
            conversation beside it. The same card as on /progress. Everything
            under it is still here, demoted: outlined, not filled. */}
        {/* Once, after a free sign-up (`joinedHome`): what the account gives, then this page's one step under it. */}
        {joined && signedIn && (
          <WelcomeCard
            meaningT={dict.meaning}
            words={{ ...t.welcome, items: allowance ? [allowanceWords(t, locale, allowance).answers, ...t.welcome.items] : t.welcome.items }}
          />
        )}
        {/* A seat from an organisation is a course with an end: its page says the next step in it. */}
        {learning.length > 0 && !current && (
          <AppGroup>
            {learning.map((org) => <AppRow key={org.id} href={href(locale, `me/course/${org.id}`)} icon="organisations" title={orgWords(locale).course.eyebrow} body={org.name} />)}
          </AppGroup>
        )}
        {current ? (
          <CourseNext data={{ ...current.course, name: "" }} links={courseLinks(locale, current.org, current.course.course, href(locale, ""))} org={current.org.name} page={href(locale, `me/course/${current.org.id}`)} w={orgWords(locale).course} dict={getDictionary(locale)} date={(iso) => formatDate(iso, locale)} />
        ) : (
          <NextActionSection locale={locale} />
        )}
        <div>
          <GuidedPathSection locale={locale} titles={dict.situations.scenes} compact />
          <TodayPanel t={dict.streak} s={dict.shell} locale={locale} dueQuestions={dict.practice.dueToday} kit={kit} quiet />
        {/* «Talk with Heidi» (G, 2026-12-06: "it doesn't really look like
            there's an option to have fluid conversation") is the link beside
            the next action's button, on the first screen of a phone. It was
            also a card here, the same words twice on one screen. */}
        </div>
        {/* A PHONE STOPS HERE: today is one next step and what is due. The rest
            has screens of its own there, listed under «Me» (`/me`). */}
        <div className="flex flex-col gap-12 max-md:hidden sm:gap-16" data-dashboard-rest>
        {/* «Was willst du üben?» — the owner, 2026-12-03, from this page:
            "There are no ways for me to choose what I want to exercise." */}
        {/* Folded, as on /practice: one closed row that says what it holds. */}
        <details id="builder" className="group scroll-mt-anchor border-y border-border-subtle" data-dashboard-builder>
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">{dict.practice.customise.title}</span>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-fg-muted transition-transform group-open:rotate-180">
              <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div className="pb-8">
            <PracticeBuilder t={dict.practice.builder} targets={builderTargets(locale, data)} locale={locale} back={href(locale, "")} />
          </div>
        </details>
        <HabitsPart locale={locale} />
        <ProfileCard kit={profileKit(locale, { signedIn, canMail: Boolean(session?.user?.email), accounts: authEnabled }, data)} />

        {/* TOGETHER, and the way back to the public home page: the two things
            a signed-in person could not reach from here (G, 2026-12-06). */}
        <section aria-labelledby="together-heading" data-dashboard-together>
          <h2 id="together-heading" className="subhead">
            {dict.nav.groupTogether}
          </h2>
          <RowList className="mt-3 max-w-measure">
            <RowLink href={href(locale, "play")} title={dict.nav.play} body={dict.nav.blurbs.play} />
            <RowLink href={href(locale, "stammtisch")} title={dict.nav.stammtisch} body={dict.nav.blurbs.stammtisch} />
          </RowList>
          <p className="mb-0 mt-3">
            <Link href={href(locale, WELCOME)} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent" data-dashboard-welcome>
              {dict.nav.welcome} →
            </Link>
          </p>
        </section>

        <MoreSection label={dict.shell.more} lead={dict.shell.moreLead}>
          {/* Progress: each renders nothing until it has something true to say. */}
          <FocusPanel t={dict.practice} grammarT={dict.grammar} situationsT={dict.situations} skillsT={dict.progressBy.skills} locale={locale} />
          <ProgressBy t={dict.progressBy} />
          <SituationList kit={kit} variant="yours"
              fallbackTitle={dict.nav.situations} linesLabel={dict.situations.linesLabel} allLabel={dict.shell.courseOpen} />
          <MasteredPanel
            t={dict.review}
            grammarT={dict.grammar}
            vocabularyT={dict.vocabulary}
            sceneTitles={Object.fromEntries(scenes.map((scene) => [scene.id, scene.title]))}
            locale={locale}
          />
          <PatternsPanel t={dict.review} />
          {/* The channels they follow, once they follow one. Server-rendered. */}
          <ChannelsPanel t={dict.channels} s={dict.shell} locale={locale} videos={videos} />

          {/* THEIR WORDS, one section: the ones due are asked first, then the whole list. */}
          <WordsPart locale={locale} />

          {/* The people side: what you were talking about, and your groups. */}
          <div className={`grid gap-12 ${resumable ? "lg:grid-cols-2" : ""}`}>
            {/* Only with a saved conversation: a heading over «no
                conversations yet» is an empty box. */}
            {resumable && (
              <section aria-labelledby="recent-heading" className="min-w-0">
                <h2 id="recent-heading" className="subhead">
                  {dict.review.recentTitle}
                </h2>
                <div className="mt-3">
                  <RecentConversations conversations={conversations} t={dict.review} locale={locale} untitled={dict.chat.full.untitled} />
                </div>
              </section>
            )}
            <section id="groups" aria-labelledby="groups-heading" className="scroll-mt-anchor min-w-0">
              <h2 id="groups-heading" className="subhead">
                {dict.groups.title}
              </h2>
              <div className="mt-3">
                <GroupList t={dict.groups} micT={dict.chat} locale={locale} signedIn={signedIn} groups={groups} />
              </div>
            </section>
          </div>
        </MoreSection>

        </div>

        {/* Signed OUT, the account is the one thing this page cannot give, so
            the door to it closes the page. */}
        {authEnabled && !signedIn && (
          <section aria-labelledby="signin-heading" className="border-t border-border-subtle pt-10">
            <h2 id="signin-heading" className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
              {t.signInWith}
            </h2>
            <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-secondary">{withGuestLimit(t.notSignedInBody, t, locale, allowance)}</p>
            <form
              className="mt-4"
              action={async () => {
                "use server";
                await signIn("orangecat", { redirectTo: afterSignIn(href(locale, "portal")) });
              }}
            >
              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90"
              >
                {t.signInWith}
              </button>
            </form>
            <p className="mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{t.whyBody} {t.whyShared}</p>
          </section>
        )}
      </div>
    </Shell>
    </>
  );
}

/** The first course of a seat that has something to do now, or null; a page is never lost over it. */
async function courseWithStep<O extends { id: string; name: string; sector: string; courses: readonly string[] }>(learning: readonly O[], actorId: string | null) {
  if (!actorId || learning.length === 0) return null;
  try {
    const { myCourses } = await import("@/lib/domain/orgs/my-course");
    for (const org of learning) {
      const course = (await myCourses(org, actorId)).find((c) => c.path.step !== "wait" && c.path.step !== "done");
      if (course) return { org, course };
    }
  } catch (error) {
    console.warn("[orgs] the course's step is not on the home page", error instanceof Error ? error.name : "unknown");
  }
  return null;
}
