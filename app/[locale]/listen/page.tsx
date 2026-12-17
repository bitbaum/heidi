import type { Metadata } from "next";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { byMedium, flow } from "@/lib/listening/flow";
import { suggested } from "@/lib/listening/suggested";
import { earOf, inTarget, sourcesFor, teachesStandard } from "@/lib/listening/course";
import { dayCursor } from "@/lib/listening/today";
import { ForYou } from "../_components/listening/for-you";
import { ListeningRow, ListeningRowBody } from "../_components/listening/listening-row";
import { ChannelsInvite } from "../_components/listening/channels-invite";
import { Shell } from "../_components/shell/page-shell";
import { Scene, SCENE_ACTION, leadParts } from "../_components/shared/scene";
import { href } from "@/lib/i18n/routes";
import { SectionNav, SectionNavLayout } from "../_components/shared/section-nav";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

/**
 * Rebuilt hourly, so "three for today" is a promise the page keeps.
 *
 * The picks rotate on the day of the year. Prerendered once at build time that
 * number would freeze on the day it shipped, and the same three rows would be
 * "today's" for a month — the feature would look implemented and quietly not
 * be. An hour is far finer than the rotation it serves.
 */
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "listen", { title: dict.listening.title, description: dict.listening.lead });
}

/**
 * Where a learner can actually hear this language today.
 *
 * The page is a register and not an essay for the same reason `/technology`
 * is: the useful thing is the per-row fact, and prose about Swiss media is
 * something anybody could have written without knowing any of it.
 *
 * What the prose at the top IS for is the one thing the rows cannot say on
 * their own — that half of this material is not dialect, that the split is
 * invisible to the person who needs it most, and that our own labels are
 * inferences until somebody sits down and listens.
 */
export default async function ListenPage({ params }: { params: Promise<{ locale: string }> }) {
  const course = await pageCourseData();
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dictionary = await pageDictionary(locale);
  const t = dictionary.listening;
  // Only the rows this course's learner can use (`listening/course.ts`): every
  // row for Zurich German, the Standard German ones for Swiss Standard German,
  // none yet for a course in another language, which gets the honest page below.
  const ear = earOf(course.pack);
  const sources = sourcesFor(ear);
  const groups = byMedium(sources);
  const [leadFirst, leadRest] = leadParts(t.lead);

  /**
   * Three to start with, rotating daily.
   *
   * WHY THE PAGE NEEDS THIS AS WELL AS THE LIST. Fifty-six rows is a
   * catalogue, and a catalogue answers "what is there" while the learner
   * standing in front of it is asking "what do I do now". `flow.ts` was built
   * to answer the second question and was rendered nowhere at all — the page
   * shipped as the half that was easy to show.
   *
   * `inSwitzerland: false` is the honest default for a reader we know nothing
   * about: everything offered here plays anywhere, because handing somebody a
   * link that answers "not available in your country" reads as the product
   * being broken rather than as a licensing fact.
   *
   * The cursor is the day of the year, so the three change tomorrow and are
   * the same for everyone today — which keeps the page cacheable and keeps
   * server and client from disagreeing about what today picked.
   */
  const today = flow({ inSwitzerland: false, includeStandard: teachesStandard(ear) }, { take: 3, cursor: dayCursor(), sources });
  // id -> endonym, built once, from the DISPLAY projection rather than the
  // pack. A page that imports `variety/active` pulls the whole pack — English
  // maintainer prose included — into what a reader is served, and there is a
  // test that refuses it. The projection is the reader-facing half.
  const areaNames = new Map(course.display.areas.map((area) => [area.id, area.endonym]));

  /**
   * What can be suggested for an interest, ranked, and each of those rows
   * drawn here. Which of them a learner sees is decided in their browser
   * (`ForYou`), where their interests are; this page stays the same page for
   * everyone and stays cached.
   */
  const suggestions = suggested(course.pack);
  const candidates = suggestions.map((s) => s.candidate);
  const suggestionRows = Object.fromEntries(
    suggestions.map(({ source }) => [source.id, <ListeningRowBody key={source.id} source={source} t={t} areaNames={areaNames} follow={{ t: dictionary.channels, locale }} />]),
  );

  // Nothing in the register for this course: the page says so, and offers
  // what works in any language, the channels a learner picks themselves.
  if (sources.length === 0) {
    return (
      <>
        <Scene size="band" light="luzernDay" dark="luzernNight" photos={dictionary.photos} creditHref={`${href(locale, "impressum")}#photos`} kicker={dictionary.nav.listen} title={t.title} lead={t.none} position="52% 50%" />
        <Shell>
          <div className="pb-16" data-listen-none>
            <ChannelsInvite t={dictionary.channels.invite} locale={locale} />
          </div>
        </Shell>
      </>
    );
  }

  return (
    <>
      {/* One place, the page's name, one line — and the one thing to do with
          twenty minutes. The catalogue is under it. See `shared/scene.tsx`. */}
      <Scene size="band"
        light="luzernDay"
        dark="luzernNight"
        photos={dictionary.photos}
        creditHref={`${href(locale, "impressum")}#photos`}
        kicker={dictionary.nav.listen}
        title={t.title}
        lead={leadFirst}
        position="52% 50%"
      >
        {today.length > 0 && (
          <a href="#today" className={SCENE_ACTION}>
            {/* What it leads to — today's three picks — in one line at 390px.
                It said «Zwanzig Minuten», which names a duration, not a
                place to go or a thing to do there. */}
            {t.todayShort}
            <span aria-hidden="true">↓</span>
          </a>
        )}
      </Scene>
    <Shell>
      {leadRest && <p className="mb-0 max-w-measure pt-12 text-lead leading-relaxed text-fg-secondary sm:pt-16">{leadRest}</p>}

      {/* What fits THIS learner comes first, straight under the title and its
          one line: with interests chosen it is their rows, without it is the
          one card that asks. The warning, the day's picks and the whole
          register stay below, for everyone. */}
      <div className="reveal pb-12 pt-10 sm:pb-16">
        <ForYou t={t.forYou} options={dictionary.profile.interests.options} candidates={candidates} rows={suggestionRows} allHref={`#${groups[0]?.medium ?? "today"}`} />
      </div>

      {/*
        A CONTENTS RAIL, because this page is a catalogue.

        Reported as "long page hard to navigate", and it is: the warning, what
        to watch today, and then one section per medium, each a list of links.
        A reader four screens into the podcasts had no way to see that films
        existed below or to get back to the top. The rail is built from the
        same groups the page renders, so a new medium appears in both.
      */}
      <SectionNavLayout
        nav={
          <SectionNav
            label={dictionary.nav.contents}
            sections={[
              // No chip for the section that opens the page: its heading stands right under
              // the strip, and the same sentence twice read as a mistake (QA, 2026-12-02).
              ...(today.length > 0 ? [{ id: "today", label: t.todayTitle }] : []),
              ...groups.map((group) => ({ id: group.medium, label: t.medium[group.medium] })),
            ]}
          />
        }
      >
      <div className="border-t border-border-subtle pt-10">
        {/* The diglossia warning sits ABOVE the list, because a reader who
            scrolls straight to the links and picks the name they recognise
            picks the Tagesschau. */}
        {/* The warning is for a learner whose rows split between the language
            they learn and the one they already have; a Swiss Standard German
            learner's rows are all their own. */}
        {sources.some((source) => !inTarget(ear, source)) ? (
          <section id="diglossia" className="max-w-measure scroll-mt-anchor">
            <h2 className="subhead">{t.diglossiaTitle}</h2>
            <p className="mt-3 text-base leading-relaxed text-fg-secondary">{t.diglossiaBody}</p>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">{t.basisNote}</p>
          </section>
        ) : (
          <p className="mb-0 max-w-measure text-sm leading-relaxed text-fg-muted">{t.basisNote}</p>
        )}

        {/* The one thing on this page that is yours: channels Heidi watches
            for you. Between the warning and the picks, because it is what
            turns a catalogue into a habit. */}
        <ChannelsInvite t={dictionary.channels.invite} locale={locale} />

        {/* After the warning and before the catalogue: the trap first, then
            what to do about it today, then everything there is. */}
        {today.length > 0 && (
          <section aria-labelledby="today-heading" id="today" className="reveal mt-14 scroll-mt-anchor sm:mt-20">
            <h2 id="today-heading" className="subhead">
              {t.todayTitle}
            </h2>
            <p className="mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.todayBody}</p>
            <ul className="mt-4 flex flex-col">
              {today.map((source) => (
                <ListeningRow key={source.id} source={source} t={t} areaNames={areaNames} follow={{ t: dictionary.channels, locale }} />
              ))}
            </ul>
          </section>
        )}

        <div className="mt-14 flex flex-col gap-14 sm:mt-20 sm:gap-20">
          {groups.map((group) => (
            <section key={group.medium} id={group.medium} className="reveal scroll-mt-anchor">
              <h2 className="subhead">{t.medium[group.medium]}</h2>
              <ul className="mt-4 flex flex-col">
                {group.sources.map((source) => (
                  <ListeningRow key={source.id} source={source} t={t} areaNames={areaNames} follow={{ t: dictionary.channels, locale }} />
                ))}
              </ul>
              {/* Said where it is useful — beside the films — rather than in
                  a general note nobody reads before clicking. */}
              {group.medium === "film" && (
                <div className="mt-6 max-w-measure border-l-2 border-border-subtle pl-4">
                  <h3 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.filmsTitle}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-secondary">{t.filmsBody}</p>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
      </SectionNavLayout>
    </Shell>
    </>
  );
}
