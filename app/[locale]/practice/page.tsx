import { GuidedPathSection } from "../_components/profile/guided-path-section";
import { LevelAsk } from "../_components/profile/level-ask";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href, navGroups } from "@/lib/i18n/routes";
import { parseScope } from "@/lib/domain/practice/scope";
import { WRITING_LESSONS } from "@/lib/domain/lessons/writing";
import { writingPoolFor } from "@/lib/domain/lessons/writing-published";
import { SessionLink } from "../_components/session/links";
import { MODES, itemsFor, offeredDrills, parseFlow, parseMode, testable } from "@/lib/domain/practice/mode";
import { sittingQuery } from "@/lib/domain/practice/sitting";
import { fill } from "@/lib/i18n/fill";
import { SOURCES, shortCitation } from "@/lib/research/sources";
import { scopeName } from "./scope-name";
import { Shell } from "../_components/shell/page-shell";
import { AppGroup, AppRow } from "../_components/shell/app-rows";
import { leadParts } from "../_components/shared/scene";
import { MeaningQuestion } from "../_components/shared/meaning";
import { FocusPanel } from "../_components/dashboard/focus-panel";
import { PracticeChooser } from "../_components/practice/practice-chooser";
import { StartCard } from "../_components/session/start-card";
import { DifficultyControl } from "../_components/session/difficulty";
import { PracticePreferences } from "../_components/session/preferences";
import { CourseProgress } from "../_components/session/course-progress";
import { StreakLine } from "../_components/practice/streak-card";
import { WarmupInvite } from "../_components/warmup/warmup-invite";
import { SituationList } from "../_components/situations/situation-list";
import { situationKit } from "../_components/situations/situation-kit";
import { PlayTogether } from "../_components/play/play-together";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { CourseNote } from "../_components/course/course-note";
import { courseOffers, unoffered } from "@/lib/course/offers";
import { courseLean, startLean } from "@/lib/course/lean";
import { levelNames } from "@/lib/domain/practice/levels";
import { PracticeBuilder } from "../_components/practice/practice-builder";
import { builderTargets } from "../_components/practice/builder-data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "practice", { title: dict.practice.title, description: dict.practice.lead });
}

/** The rooms a phone lists first. */
const FIRST_ROOMS: readonly string[] = ["speaking", "listen", "situations"];
const rank = (key: string) => (FIRST_ROOMS.includes(key) ? FIRST_ROOMS.indexOf(key) : FIRST_ROOMS.length);

/**
 * The page where the learner is asked instead of shown.
 *
 * THE ITEMS ARE GENERATED ON THE SERVER and handed to the client component as
 * data. The pack is large and full of prose — every rule's reason, every
 * grammar topic's explanation — and none of it is needed to ask eight
 * questions. `ASKED_ITEMS` is the projection that sends the questions and
 * leaves the book behind; this page never sees the pack, which is what
 * `display.test.ts` enforces and why it is a separate module.
 *
 * The other half of a session never comes through this page at all: the
 * learner's own kept words live in their browser and are turned into items
 * there. That is not an implementation detail but the privacy claim on
 * `/privacy` holding under a feature that would have been easier to build by
 * breaking it.
 */

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.practice;
  // The request's course (A06): the deployment's own unless HEIDI_MULTI_COURSE is on.
  const data = await pageCourseData();
  // What it has behind the warm-up and grammar doors (`course/offers.ts`).
  const offers = courseOffers(data);

  /**
   * WHAT THIS SITTING IS ABOUT, read from the URL.
   *
   * `/practice` is the whole pool and stays exactly as it was.
   * `/practice?topic=am-progressive` is the same page narrowed to one thing,
   * and it is what every reference surface now links to — the grammar topic
   * you have just read, the scene you have just skimmed, the group of words
   * you are looking at. The narrowing happens HERE, on the server, where the
   * items and the URL both are; the session component is handed a pool and
   * does not need to know what a scope is.
   */
  const query = await searchParams;
  const scope = parseScope(query);

  /**
   * AND WHAT KIND OF SITTING IT IS, read from the same URL.
   *
   * Two axes, independent of the scope and of each other: what the hands do
   * (`mode`) and when the learner finds out (`flow`). Both narrow the pool
   * here, on the server, for the same reason the scope does — the items and
   * the URL are both in this function, and the session component is handed a
   * pool rather than a set of rules about one.
   */
  const mode = parseMode(query);
  const flow = parseFlow(query);
  const showPath = scope.kind === "all" && flow === "practice";

  const pool = data.pool.sittingPool(scope);
  // A test of this scope would be two or three taps: offer it as practice.
  if (flow === "test" && !testable(pool)) {
    const practice = sittingQuery({ scope, mode: "mixed", flow: "practice" });
    redirect(practice ? `${href(locale, "practice")}?${practice}` : href(locale, "practice"));
  }
  const items = itemsFor(pool, mode, flow);
  const named = scopeName(dict, scope);

  /**
   * A scope that matches nothing says so, and offers the way out.
   *
   * This is reachable by editing the URL and, more importantly, by following a
   * link from a topic the pack has not written questions for yet — a grammar
   * topic with no examples produces no cloze items, and pretending otherwise
   * would drop somebody into a blank session with no explanation.
   */
  const empty = items.length === 0;
  // Only the drills this course can fill (`offeredDrills`).
  const drills = offeredDrills(data.pool.sittingPool);
  const [leadFirst, leadRest] = leadParts(t.lead);

  return (
    <Shell>
      {/*
        THE START IS THE FIRST SCREEN: the page's name, one line, one filled
        button and the line that says what the round holds.

        It was a photograph as tall as the phone with the words at its foot
        and the button outlined on the picture, then the next step's card
        with a second filled button for the lesson the path list below
        offers again (owner, from a phone, 2026-12-16; the same pattern was
        taken off «Mein Bereich»). What tailors a round is folded under it.
      */}
      <section className="border-b border-border-subtle pb-8 pt-8 sm:pb-12 sm:pt-12" data-practice-start>
        <StreakLine t={dict.streak} locale={locale} />
        <h1 className="headline mt-3 text-title">{t.title}</h1>
        {/* The subject of a scoped sitting, named: a drill that has silently
            been narrowed is worse than one that has not. */}
        <p className="mb-0 mt-3 max-w-measure text-lead leading-relaxed text-fg-secondary">{scope.kind !== "all" ? fill(t.scopedTo, { what: named }) : leadFirst}</p>
        {/* A course that is not written in the reader's language says which one its meanings come in, before the first question shows it. */}
        <CourseNote locale={locale} course={data.course.id} t={dict.settings.course} className="mt-4" />
        {/* Before anything is taught: where this learner starts. */}
        {showPath && <div className="mt-6"><LevelAsk t={dict.profile.hears} /></div>}
        {/* The path's next lesson is what the page starts with: somebody who
            opens it came to go on, and a round across everything is the other
            way in (owner, 2026-12-31: «the paths, lessons are not really
            there»). One filled button: the lesson's. */}
        {showPath && <GuidedPathSection locale={locale} titles={dict.situations.scenes} short />}
        <div className={showPath ? "" : "mt-6"}>
          {/* The questions are on the session screen, not on this page — see
              `session/frame.tsx`. This is the button the chooser configures. */}
          {empty ? (
            <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.scopeEmpty}</p>
          ) : (
            <StartCard
              scope={scope}
              mode={mode}
              flow={flow}
              t={t}
              sessionT={dict.session}
              locale={locale}
              ids={scope.kind === "all" && mode === "mixed" ? undefined : items.map((item) => item.id)}
              lean={startLean(courseLean(data))}
              quiet={showPath}
            />
          )}
        </div>
      </section>

      <div className="pb-2">
        {/* EVERYTHING THAT TAILORS A ROUND, behind one closed row. It was
            the first thing under the path, open: a search, three rows of
            tiles, three of options and nine skill buttons, read on every visit
            by a learner who wanted the button above. Folded, the page reads:
            start, your path, your situations. A scoped sitting opens it, since
            there the learner came to choose. */}
        <details className="group border-b border-border-subtle" open={scope.kind !== "all"} data-practice-customise>
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className="block font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">{t.customise.title}</span>
              <span className="mt-1 block text-sm text-fg-secondary">{t.customise.lead}</span>
            </span>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-fg-muted transition-transform group-open:rotate-180">
              <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
        <section aria-label={t.customise.title} className="flex flex-col gap-8 pb-12 pt-4">
          {/* «Was willst du üben?»: words, a topic, a situation, an area or
              the weak spots — a quick round, until it sticks, or a test. */}
          {scope.kind === "all" && (
            <div id="builder" className="scroll-mt-anchor border-b border-border-subtle pb-10">
              <PracticeBuilder t={t.builder} targets={builderTargets(locale, data)} locale={locale} back={href(locale, "practice")} />
            </div>
          )}
          {scope.kind !== "all" ? (
            <Link href={href(locale, "practice")} className="inline-flex min-h-11 items-center self-start text-link underline underline-offset-4 hover:text-accent">
              {t.scopeAll}
            </Link>
          ) : (
            leadRest && <p className="mb-0 max-w-measure text-lead leading-relaxed text-fg-secondary">{leadRest}</p>
          )}

          {/* What kind of sitting this is: it changes every question that
              follows, so it is the first thing under the start. */}
          <PracticeChooser
            mode={mode}
            flow={flow}
            scope={scope}
            quick={scope.kind === "all"}
            t={t}
            locale={locale}
            available={{
              modes: MODES.filter((m) => itemsFor(pool, m, "practice").length > 0),
              test: testable(pool),
            }}
          />

          {/* How hard, in one row of three — the learner's own lever, kept
              per course in this browser. A test is not levelled: it asks what
              it asks. */}
          {flow === "practice" && <DifficultyControl t={t.fresh} levels={levelNames(dict.progressBy, data.course.entry)} />}
          {/* How long a sitting is, and how the conversation partner corrects (L07). */}
          {flow === "practice" && <PracticePreferences t={dict.learning.prefs} />}
        {scope.kind === "all" && flow === "practice" && drills.length > 0 && (
          <section aria-labelledby="drills-heading" className="border-t border-border-subtle pt-8">
            <h2 id="drills-heading" className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
              {t.drills.title}
            </h2>
            <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.drills.lead}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {drills.map(({ id, count }) => (
                <li key={id}>
                  <SessionLink
                    locale={locale}
                    scope={{ kind: "skill", id }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary transition-colors hover:bg-surface-page"
                  >
                    {dict.progressBy.skills[id]}
                    <span className="tabular-nums text-fg-muted">{count}</span>
                  </SessionLink>
                </li>
              ))}
            </ul>
          </section>
        )}
        </section>
        </details>
        {/* A PHONE STOPS HERE: start, the next lesson, your own round, and the
            rooms as rows. What follows below is each of those rooms again. */}
        {scope.kind === "all" && (
          <div className="pt-8 md:hidden" data-practice-rooms>
            <AppGroup title={dict.phone.morePractice}>
              {navGroups(unoffered(offers))
                .filter(({ group }) => group === "learn" || group === "practise")
                .flatMap(({ routes }) => routes)
                .filter((route) => route.key !== "practice")
                // Speaking first, then listening: what a learner came for (owner, 2026-12-24). The rest as the menu has it.
                .sort((a, b) => rank(a.key) - rank(b.key))
                .map((route) => (
                  <AppRow key={route.key} href={href(locale, route.segment)} icon={route.key} title={dict.nav[route.key]} />
                ))}
            </AppGroup>
          </div>
        )}
        <div className={scope.kind === "all" ? "max-md:hidden" : undefined}>
        <div className="h-10" aria-hidden="true" />

        {/* How far through the course, from the learner's own answers. */}
        {scope.kind === "all" && <CourseProgress t={t.fresh} catalog={data.pool.catalog} className="mb-8" />}

        {/* What you know and what you do not, on one map (`/progress`). */}
        {scope.kind === "all" && (
          <Link href={href(locale, "progress")} className="group mb-8 flex min-h-16 min-w-0 items-center gap-3 border-y border-border-subtle py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-base font-semibold leading-snug tracking-display text-fg-primary">{dict.knowledge.practiceLink.title}</span>
              <span className="block text-sm text-fg-secondary">{dict.knowledge.practiceLink.body}</span>
            </span>
            <span aria-hidden="true" className="shrink-0 text-fg-muted group-hover:text-fg-primary">
              →
            </span>
          </Link>
        )}

        {/* Asked once, after the start and never in front of it: which
            language meanings are shown in. Renders nothing in an interface
            language without glosses, or once it has been answered. */}
        <MeaningQuestion t={dict.meaning} />

        {/* The learner's own situations, as the rows every list of them is
            (`SituationList`): each opens its guided run. It was twenty chips
            to tick; which situations are theirs is a row of the profile. */}
        {scope.kind === "all" && (
          <div className="mb-10 border-t border-border-subtle pt-10">
            <SituationList
              kit={situationKit(locale, data)}
              variant="yours"
              fallbackTitle={dict.nav.situations}
              linesLabel={dict.situations.linesLabel}
              allLabel={dict.shell.courseOpen}
              changeHref={href(locale, "profile")}
              changeLabel={dict.mySituations.change}
            />
          </div>
        )}
        {scope.kind === "all" && offers.warmup && <WarmupInvite t={dict.warmup} locale={locale} variant="line" />}

        {/* Where the answers are kept. It was a second paragraph in the header,
            which pushed the start button below the first screen of a phone for
            everybody, every time, to say something read once. */}
        <p className="mb-8 max-w-measure text-sm leading-relaxed text-fg-muted">{t.note}</p>

        {/* Practising together: a challenge, or a live round (`/play`). */}
        <PlayTogether t={dict.play} locale={locale} subject={scope.kind === "scene" ? `scene:${scope.id}` : undefined} stammtisch={dict.stammtisch} />

        {/* Only on the unscoped page: inside a scoped sitting the learner has
            already said what they want to work on, and offering them three
            other things is the product arguing with them. */}
        {/* One thing on end: every verb form, every article, every sound
            rule (`Scope` kind `skill`). Offered here to anybody; the weak
            points below and Heidi's review offer the one this learner needs. */}
      {scope.kind === "all" && flow === "practice" && writingPoolFor(WRITING_LESSONS[0]!.id, data).length > 0 && (
          // The writing path (`lessons/writing.ts`): how Switzerland writes, lesson by lesson.
          <section aria-labelledby="writing-heading" className="mb-8 border-t border-border-subtle pt-8" data-writing-entry>
            <h2 id="writing-heading" className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
              {dict.writing.title}
            </h2>
            <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-secondary">{dict.writing.lead}</p>
            <Link href={`${href(locale, "lessons")}/writing`} className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-page">
              {dict.lesson.start}
            </Link>
          </section>
        )}
        {scope.kind === "all" && flow === "practice" && (
          <FocusPanel t={t} grammarT={dict.grammar} situationsT={dict.situations} skillsT={dict.progressBy.skills} locale={locale} />
        )}
        </div>
      </div>

      {/* WHY IT IS BUILT LIKE THIS, with the papers, on the page it describes:
          the claim belongs where the doubt is. Every row names its source and
          links to it; where the literature gives a direction and not a number,
          the row says the number is ours. */}
      <section aria-labelledby="why" className="mt-14 max-md:hidden">
        {/* FOLDED SHUT (`<details>`: it opens without JavaScript and
            find-in-page opens it), as the same closed row as «Mehr» on the
            personal page. Open, it made this page 4,800 pixels on a phone. */}
        <details className="group border-y border-border-subtle">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
            <h2 id="why" className="mb-0 font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
              {t.whyTitle}
            </h2>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-fg-muted transition-transform group-open:rotate-180">
              <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>

        <p className="mb-8 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{t.whyLead}</p>

        <ul className="flex flex-col gap-7">
          {t.why.map((entry) => (
            <li key={entry.claim}>
              <h3 className="max-w-measure font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
                {entry.claim}
              </h3>
              <p className="mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{entry.detail}</p>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {entry.source.map((id) => (
                  <a
                    key={id}
                    href={SOURCES[id].url}
                    rel="noreferrer"
                    className="font-mono text-caption text-link underline underline-offset-4 hover:text-accent"
                  >
                    {shortCitation(id)}
                  </a>
                ))}
              </p>
            </li>
          ))}
        </ul>

        <Link
          href={href(locale, "method")}
          className="mt-8 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
        >
          {t.whyMore} →
        </Link>
        <div className="pb-8" />
        </details>
      </section>

      {/* Where the answers are explained, for somebody who arrived here first.
          A drill links to the specific topic it came from; these two are the
          general way back into reading rather than answering. */}
      <nav aria-label={t.title} className="mt-4 flex flex-wrap gap-x-6 gap-y-2 max-md:hidden">
        {offers.grammar && (
          <Link
            href={href(locale, "grammar")}
            className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
          >
            {dict.nav.grammar}
          </Link>
        )}
        <Link
          href={href(locale, "vocabulary")}
          className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
        >
          {dict.nav.vocabulary}
        </Link>
      </nav>
    </Shell>
  );
}
