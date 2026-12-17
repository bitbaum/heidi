import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { pageMetadata } from "@/lib/config/seo";
import { PageHeader, Shell } from "../_components/shell/page-shell";
import { situationKit } from "../_components/situations/situation-kit";
import { knowledgeKit } from "../_components/knowledge/knowledge-kit";
import { NextActionSection } from "../_components/next/next-action-section";
import { KnowledgeView } from "../_components/knowledge/knowledge-view";
import { LearningEvidence } from "../_components/knowledge/learning-evidence";
import { pageCourseData, pageDictionary } from "@/lib/course/request";


type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  const t = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE).knowledge;
  return pageMetadata(raw, "progress", { title: t.title, description: t.lead, noindex: true });
}

/**
 * «Was du kannst»: where you are, where you are going, what to learn next.
 *
 * WHY IT IS NOT A MAP ANY MORE. It was one: every situation, topic and word
 * group a dot, rows of dots per area, lines between neighbours. The owner,
 * 2026-12-03: "That so-called map is just random dots thrown around. Does it
 * actually make sense as a tool that helps people understand where they are,
 * where their weak parts are, where their strong parts are?" It did not. The
 * dots had no labels a phone could fit, the lines meant nothing a reader
 * could name, the position of a dot carried no information, and on a 390px
 * screen the page was a long column of identical empty circles. To learn
 * anything from it a reader had to tap dots one by one.
 *
 * WHAT A LEARNER COMES HERE TO ASK, in the order they ask it, and so the
 * order of the page:
 *
 * 1. "What should I do now?" — ONE step, its reason in the learner's own
 *    numbers («Apéro: 4 Sätze wackeln noch»), one black button that opens
 *    exactly that sitting; at most two quieter alternatives. A list of ten
 *    equal suggestions is a decision handed back to the person who came to
 *    have it made. The same card is on the personal page, from the same
 *    function (`planOf`), so the two never disagree.
 * 2. "Where do I stand?" — one row per area, the learner's own area first:
 *    a single bar of the lines that sit, that wobble and that were never
 *    asked, and "x of y situations started". A bar, because three counts
 *    side by side are read as a proportion anyway, and the bar is the only
 *    visual here that says something the words do not. Areas with nothing
 *    begun are one line — «Noch nicht angefangen: Spitäler, Schulen …» — not
 *    a wall of empty bars that reads as failure.
 * 3. "What is inside?" — an area opens onto its situations (or topics, or
 *    word groups), each with a small bar, a status word (Sitzt, Wackelt,
 *    Begonnen, Neu) and the action that fits it: «Bis es sitzt» for what
 *    wobbles, «Starten» for what is new, «Üben» for the rest. Sorted by what
 *    to do next, not alphabetically: what wobbles, what was begun, what is
 *    due again, what is new, and what sits last.
 * 4. A new learner sees a short line on what will appear here and the first
 *    step — from their profile, or the course's first situation — and no
 *    grey wall.
 *
 * Every row is an action (fleet rule: every page leads to an action). The
 * colours are said once, in a legend under the heading, and never alone: a
 * status word stands beside every bar. Nothing is invented — no estimate of
 * minutes, no "most popular", no percentage of the person (§8): every count
 * is the learner's own record, read by `lib/domain/progress/plan.ts`.
 *
 * Personal and noindex, like settings: the page is the same for everybody
 * until the browser reads its own records. Signed out it reads this device;
 * signed in, the other devices' records are added (`sync-stores.ts`).
 */
export default async function ProgressPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  // The request's course (A06).
  const data = await pageCourseData();
  const kit = knowledgeKit(locale, data, { ids: true });
  const dict = await pageDictionary(locale);
  const { outlines, warmupScenes, warmupLadder } = situationKit(locale, data);

  return (
    <Shell>
      <PageHeader title={kit.t.title} lead={kit.t.lead} />
      <div className="py-10 sm:py-14">
        {/* The one next action, the same card as on the start page and
            /practice (L01). This page had its own «next step» from the
            knowledge plan alone, and it named a different situation than
            the other two pages did. */}
        <div className="mb-12">
          <NextActionSection locale={locale} />
        </div>
        <KnowledgeView kit={kit} situations={{ outlines, warmupScenes, warmupLadder }} next={false} />
      </div>
      {/* On your own, and change over time (L08, G04): what the plan above does not say. */}
      <div className="pb-10 sm:pb-14">
        <LearningEvidence t={dict.learning} skills={dict.progressBy.skills} tiers={dict.mastery.tiers} locale={locale} />
      </div>
    </Shell>
  );
}
