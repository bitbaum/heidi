import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { CATALOG, sittingPool } from "@/lib/domain/practice/pool";
import { parseScope } from "@/lib/domain/practice/scope";
import { MODES, itemsFor, parseFlow, parseMode, testable } from "@/lib/domain/practice/mode";
import { sittingQuery } from "@/lib/domain/practice/sitting";
import { fill } from "@/lib/i18n/fill";
import { SOURCES, shortCitation } from "@/lib/research/sources";
import { scopeName } from "./scope-name";
import { BandHeader, Shell } from "../_components/shell/page-shell";
import { MeaningQuestion } from "../_components/shared/meaning";
import { FocusPanel } from "../_components/dashboard/focus-panel";
import { PracticeChooser } from "../_components/practice/practice-chooser";
import { StartCard } from "../_components/session/start-card";
import { DifficultyControl } from "../_components/session/difficulty";
import { CourseProgress } from "../_components/session/course-progress";
import { StreakLine } from "../_components/practice/streak-card";
import { WarmupInvite } from "../_components/warmup/warmup-invite";
import { MySituations } from "../_components/situations/my-situations";
import { situationDomains } from "../_components/situations/situation-domains";
import { pageMetadata } from "@/lib/config/seo";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { levelNames } from "@/lib/domain/practice/levels";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "practice", { title: dict.practice.title, description: dict.practice.lead });
}

/**
 * The page where the learner is asked instead of shown.
 *
 * THE ITEMS ARE GENERATED ON THE SERVER and handed to the client component as
 * data. The pack is large and full of prose — every rule's reason, every
 * grammar topic's explanation — and none of it is needed to ask eight
 * questions. `PACK_ITEMS` is the projection that sends the questions and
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
  const dict = getDictionary(locale);
  const t = dict.practice;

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
  const pool = sittingPool(scope);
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

  return (
    <Shell>
      <BandHeader title={t.title} lead={t.lead} tone="sky" />

      <div className="pb-2">
        {/*
          THE START, FIRST, IN ONE CARD.

          It was under the header, a streak line, a seventeen-tile form and two
          rows of options: on a phone the button this page exists for was on
          the second screen, below three other buttons that also start a
          sitting. Now the card holds what a sitting is (practise or test, and
          how) and the button that starts it, and it is the first thing under
          the title. Everything that tailors or explains comes after.
        */}
        <section aria-label={t.title} className="card-lift relative z-10 -mt-2 mb-8 p-5 sm:p-6">
          <div className="mb-5">
            <StreakLine t={dict.streak} locale={locale} />
          </div>
          {/* The subject of a scoped sitting, named, with the door back to
              everything. A drill that has silently been narrowed is worse than
              one that has not: the learner cannot tell whether the pool is small
              or the product is broken. */}
          {scope.kind !== "all" && (
            <p className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-control bg-surface-raised px-4 py-3 text-sm text-fg-secondary">
              <span>{fill(t.scopedTo, { what: named })}</span>
              <Link href={href(locale, "practice")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                {t.scopeAll}
              </Link>
            </p>
          )}

          {/* What kind of sitting this is. Above the button rather than behind
              a settings link, because it changes every question that follows. */}
          <PracticeChooser
            mode={mode}
            flow={flow}
            scope={scope}
            t={t}
            locale={locale}
            className="mb-6"
            available={{
              modes: MODES.filter((m) => itemsFor(pool, m, "practice").length > 0),
              test: testable(pool),
            }}
          />

          {/* How hard, in one row of three — the learner's own lever, kept
              per course in this browser. A test is not levelled: it asks what
              it asks. */}
          {flow === "practice" && <DifficultyControl t={t.fresh} levels={levelNames(dict.progressBy, ACTIVE_COURSE.entry)} className="mb-6" />}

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
            />
          )}
        </section>

        {/* How far through the course, from the learner's own answers. */}
        {scope.kind === "all" && <CourseProgress t={t.fresh} catalog={CATALOG} className="mb-8" />}

        {/* Asked once, after the start and never in front of it: which
            language meanings are shown in. Renders nothing in an interface
            language without glosses, or once it has been answered. */}
        <MeaningQuestion t={dict.meaning} />

        {/* The learner's own situations, chosen or to choose — the one place a
            signed-out learner can tell Heidi what they need it for. After the
            start: it tailors the sitting, it is not a gate in front of it. */}
        {scope.kind === "all" && (
          <div className="mb-6">
            <MySituations t={dict.mySituations} domains={situationDomains(locale)} />
          </div>
        )}
        {scope.kind === "all" && <WarmupInvite t={dict.warmup} locale={locale} variant="line" />}

        {/* Where the answers are kept. It was a second paragraph in the header,
            which pushed the start button below the first screen of a phone for
            everybody, every time, to say something read once. */}
        <p className="mb-8 max-w-measure text-sm leading-relaxed text-fg-muted">{t.note}</p>

        {/* Only on the unscoped page: inside a scoped sitting the learner has
            already said what they want to work on, and offering them three
            other things is the product arguing with them. */}
        {scope.kind === "all" && flow === "practice" && (
          <FocusPanel t={t} grammarT={dict.grammar} situationsT={dict.situations} locale={locale} />
        )}
      </div>

      {/*
        WHY IT IS BUILT LIKE THIS, with the papers, on the page it describes.

        Not on `/method`, and that is the decision worth recording. A method
        page is read by somebody deciding whether to trust the product; this is
        read by somebody who has just been told they got something wrong and is
        wondering whether the thing that told them knows what it is doing. The
        claim belongs where the doubt is.

        Every row names its source and links to it, so a reader can check the
        number rather than take it. Where the literature gives a direction and
        not a number — how far ahead a missed item should come back — the row
        says the number is ours. A cited estimate presented as a finding is the
        same defect as an uncited claim, one step better disguised.
      */}
      <section aria-labelledby="why" className="mt-14">
        {/*
          FOLDED SHUT, and that is a fix rather than a demotion.

          This section is four research claims with citations, and it made the
          practice page 4,800 pixels tall on a phone — so the questions, which
          are the reason anybody opened it, sat in the first fifth of a page
          that then scrolled for another four screens of prose. "Hard to
          navigate long pages like this" was the report, and it was right.

          `<details>` rather than a toggle with state: it opens without
          JavaScript, it is in the tab order and announced as expandable for
          free, and the browser's own find-in-page opens it to show a match.
          Nothing is hidden from a reader who wants it, and nothing is in the
          way of a reader who does not. The claims still live on the page they
          describe — see the note below — they are simply folded.
        */}
        {/* THE SAME CLOSED ROW AS «Mehr» on the personal page: a line above
            and below, the title, a chevron that turns. It was a display-size
            heading with a faint arrow at the far edge and a screen of white
            around it, which read on a phone as a section whose content had
            failed to load rather than as something to open. */}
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
      <nav aria-label={t.title} className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        <Link
          href={href(locale, "grammar")}
          className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
        >
          {dict.nav.grammar}
        </Link>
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
