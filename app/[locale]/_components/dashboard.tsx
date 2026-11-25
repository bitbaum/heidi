import { auth, authEnabled, signIn } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n";
import { DOMAINS } from "@/lib/situations/display";
import { PACK_ITEMS } from "@/lib/domain/practice/published";
import { askableLines } from "@/lib/domain/practice/situation-strength";
import { SituationBoard } from "./situation-board";
import { type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { afterSignIn } from "@/lib/domain/preferences/language";
import { Shell } from "./page-shell";
import { SavedWords } from "./saved-words";
import { GroupList } from "./group-list";
import { ReviewPanel } from "./review-panel";
import { FocusPanel } from "./focus-panel";
import { PatternsPanel } from "./patterns-panel";
import { MasteredPanel } from "./mastered-panel";
import { RecentConversations } from "./recent-conversations";
import { dbConfigured } from "@/lib/db";
import { groupsFor } from "@/lib/domain/groups/store";
import { conversationsFor } from "@/lib/domain/conversations/store";
import { TodayPanel } from "./today-panel";
import { StandingCards } from "./standing-cards";
import { MoreSection } from "./more-section";
import { WeekGoal } from "./week-goal";
import { WarmupInvite } from "./warmup-invite";
import { ChannelsPanel } from "./channels-panel";
import { recentVideosFor } from "@/lib/channels/store";
import { MySituations } from "./my-situations";
import { SyncOffer } from "./sync-offer";
import { ProgressBy } from "./progress-by";
import { situationDomains } from "./situation-domains";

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

export async function Dashboard({ locale }: { locale: Locale }) {
  const scenes = DOMAINS.flatMap((domain) =>
    domain.scenes.map((scene) => ({
      id: scene.id,
      title: getDictionary(locale).situations.scenes[scene.id as keyof ReturnType<typeof getDictionary>["situations"]["scenes"]]?.title ?? scene.id,
    })),
  );
  const askableByScene = Object.fromEntries(
    [...askableLines(PACK_ITEMS)].map(([scene, lines]) => [scene, [...lines].sort((a, b) => a - b)]),
  );
  const dict = getDictionary(locale);
  const t = dict.auth;
  const session = authEnabled ? await auth() : null;
  const signedIn = Boolean(session?.actorId);

  // Queried here rather than fetched on mount: the page already has the
  // session, and a signed-out visitor costs no query at all. In parallel,
  // because neither answer depends on the other and this page is now the
  // signed-in landing surface — two round trips in series would be felt.
  const [groups, conversations, videos] = signedIn && dbConfigured()
    ? await Promise.all([groupsFor(session!.actorId!), conversationsFor(session!.actorId!), recentVideosFor(session!.actorId!, 8)])
    : [[], [], []];

  const resumable = signedIn && conversations.length > 0;

  return (
    <Shell>
      {/* The page's name, small, on the sky ground: the card under it is the
          headline. It was a 44px mark, a title and a paragraph — a screen of
          introduction to a page the learner opens every day. */}
      <header className="-mx-5 bg-sky px-5 pb-14 pt-7 sm:-mx-8 sm:px-8 sm:pb-16 sm:pt-10">
        <h1 className="font-mono text-caption font-normal uppercase tracking-caps text-fg-muted">{t.portalTitle}</h1>
      </header>

      {/*
        CALM, IN THIS ORDER: one thing to do today; three facts (where you
        left off, how far through the course, your words); and everything
        else behind one «Mehr».

        It was eleven sections in one column, every list in full on every
        visit — twenty-nine word cards, twenty situations of which seventeen
        said "not started" — and it was reported from a phone as overwhelming.
        Nothing was removed: it is all under «Mehr», in the order it had.

        The gap between blocks is set HERE, once. Panels carry no outer margin.
      */}
      <div className="flex flex-col gap-6 pb-10">
        <div className="relative z-10 -mt-10 sm:-mt-12">
          <TodayPanel t={dict.streak} s={dict.shell} locale={locale} dueQuestions={dict.practice.dueToday} />
        </div>
        <StandingCards scenes={scenes} askable={askableByScene} s={dict.shell} locale={locale} />

        <MoreSection label={dict.shell.more} lead={dict.shell.moreLead}>
          <WeekGoal t={dict.streak} locale={locale} />
          <MySituations t={dict.mySituations} domains={situationDomains(locale)} />
          {signedIn && <SyncOffer t={dict.sync} />}
          <WarmupInvite t={dict.warmup} locale={locale} variant="line" />
          {/* Progress: each renders nothing until it has something true to say. */}
          <FocusPanel t={dict.practice} grammarT={dict.grammar} situationsT={dict.situations} locale={locale} />
          <ProgressBy t={dict.progressBy} />
          <SituationBoard scenes={scenes} askable={askableByScene} t={dict.situations} s={dict.shell} locale={locale} />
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

          {/* THEIR WORDS, one section: the ones due are asked first, then the
              whole list. It works signed out — it all lives in this browser. */}
          <section aria-labelledby="words-heading" id="words" className="scroll-mt-anchor">
            <h2 id="words-heading" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
              {dict.saved.title}
            </h2>
            <p className="mb-5 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{dict.saved.lead}</p>
            <ReviewPanel t={dict.review} />
            <div className="mt-6">
              <SavedWords t={dict.saved} locale={locale} />
            </div>
          </section>

          {/* The people side: what you were talking about, and your groups. */}
          <div className={`grid gap-12 ${resumable ? "lg:grid-cols-2" : ""}`}>
            {/* Only with a saved conversation: a heading over «no
                conversations yet» is an empty box. */}
            {resumable && (
              <section aria-labelledby="recent-heading" className="min-w-0">
                <h2 id="recent-heading" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
                  {dict.review.recentTitle}
                </h2>
                <div className="mt-3">
                  <RecentConversations conversations={conversations} t={dict.review} locale={locale} untitled={dict.chat.full.untitled} />
                </div>
              </section>
            )}
            <section aria-labelledby="groups-heading" className="min-w-0">
              <h2 id="groups-heading" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
                {dict.groups.title}
              </h2>
              <div className="mt-3">
                <GroupList t={dict.groups} micT={dict.chat} locale={locale} signedIn={signedIn} groups={groups} />
              </div>
            </section>
          </div>
        </MoreSection>

        {/* Signed OUT, the account is the one thing this page cannot give, so
            the door to it closes the page. */}
        {authEnabled && !signedIn && (
          <section aria-labelledby="signin-heading" className="rounded-control border border-border-subtle p-5 sm:p-6">
            <h2 id="signin-heading" className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
              {t.signInWith}
            </h2>
            <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.notSignedInBody}</p>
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
  );
}
