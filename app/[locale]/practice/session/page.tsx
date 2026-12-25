import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { ALL, coveredWords, includesSaved, parseScope, type Scope } from "@/lib/domain/practice/scope";
import { MODES, itemsFor, parseFlow, parseMode, testable, type Flow, type Mode } from "@/lib/domain/practice/mode";
import { BACK_PARAM, closeTarget, parseGoal, quickScope, sessionPath, sittingKey, sittingQuery } from "@/lib/domain/practice/sitting";
import { parseOrder } from "@/lib/domain/practice/order";
import { DrillLanguage } from "../../_components/practice/drill-language";
import { PracticeSession } from "../../_components/practice/practice-session";
import { GlossSeed, MeaningGate } from "../../_components/shared/meaning";
import { TestSession } from "../../_components/practice/test-session";
import { exerciseWords } from "../../_components/exercises/words-of";
import { PracticeChooser } from "../../_components/practice/practice-chooser";
import { SessionSettings } from "../../_components/session/settings";
import { situationKit } from "../../_components/situations/situation-kit";
import { scopeName } from "../scope-name";
import { modeLabels } from "../mode-label";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { levelNames } from "@/lib/domain/practice/levels";
import { ladderItemsOf } from "@/lib/domain/practice/ladder";
import { glossedOnly } from "@/lib/domain/practice/glossed";
import { learnerLanguage } from "@/lib/domain/meaning/meaning";
import { glossaryOf } from "@/lib/variety/gloss";
import { nearMissTablesFor } from "@/lib/variety/packs/near-miss-tables";
import { glossLocales, loadGlosses } from "@/lib/variety/packs/glosses";
import { glossesIn } from "@/lib/domain/meaning/seed";
import { courseLean } from "@/lib/course/lean";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  // A sitting, not a page: `/practice` is the one to find.
  return pageMetadata(raw, "practice/session", { title: dict.practice.title, noindex: true });
}

const sameScope = (a: Scope, b: Scope) => a.kind === b.kind && (a.kind === "all" || (b.kind !== "all" && a.id === b.id));

/**
 * The session screen for practice and the test — full screen, no site header
 * or footer (`session/frame.tsx` says why).
 *
 * The same URL as `/practice` with `/session` on the end, read the same way:
 * scope, mode and flow narrow the pool here on the server, and only the
 * questions travel to the browser. `back` is where the close button goes;
 * without it, the practice page for this same sitting.
 *
 * Every "practise" on the site opens this directly (`SessionLink`), so the
 * choices the practice page used to ask first are here, behind the chip under
 * the progress bar: what to practise, how, and whether it is a test. Only the
 * choices that have questions are offered.
 */
export default async function PracticeSessionPage({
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

  const query = await searchParams;
  const scope = parseScope(query);
  const mode = parseMode(query);
  const flow = parseFlow(query);
  const goal = parseGoal(query);
  const order = parseOrder(query);
  const data = await pageCourseData();
  const { sittingPool, adjacentPool, practisable: PRACTISABLE, catalog: CATALOG } = data.pool;
  const pool = sittingPool(scope);
  /**
   * TWO LANGUAGES ON A DRILL SCREEN: Zurich German and the page's. On a page
   * with glosses the meanings are the gloss, so an item with a meaning that
   * has none is not asked — never shown in German instead (DHE-21).
   */
  const language = learnerLanguage(locale, glossLocales(data.course.id));
  const glosses = language ? await loadGlosses(data.course.id, language).catch(() => null) : null;
  const glossary = glosses ? glossaryOf(glosses) : null;
  const tables = nearMissTablesFor(language);
  const items = glossedOnly(itemsFor(pool, mode, flow), glossary, tables);

  const sitting = sittingQuery({ scope, mode, flow, goal, order });
  const hub = sitting ? `${href(locale, "practice")}?${sitting}` : href(locale, "practice");
  const closeHref = closeTarget(query[BACK_PARAM], hub);
  // Too few to measure anything: the same scope, practised.
  if (flow === "test" && !testable(pool)) redirect(sessionPath(locale, { scope }, closeHref));
  // Nothing to ask: the practice page says why, and offers the way out.
  if (items.length === 0) redirect(hub);

  const about = (
    <SessionSettings label={chipLabel(dict, scope, mode, flow)} scopes={scopeChoices()} t={dict.session}>
      <PracticeChooser
        mode={mode}
        flow={flow}
        scope={scope}
        t={t}
        locale={locale}
        base={sessionPath(locale, { scope: ALL })}
        keep={{ [BACK_PARAM]: closeHref }}
        replace
        available={{
          modes: MODES.filter((m) => itemsFor(pool, m, "practice").length > 0),
          test: testable(pool),
        }}
        className=""
      />
      {/* How Heidi picks the way to answer, said once here instead of a switch above every question. */}
      <p className="mb-0 mt-5 max-w-measure text-sm leading-relaxed text-fg-muted">{t.ladderHint}</p>
    </SessionSettings>
  );

  /**
   * What else the sitting could be about: the page it was opened from (so
   * "everything" is never a one-way door), the current scope, and everything.
   * A switch keeps the mode when the new scope has questions for it.
   */
  function scopeChoices() {
    const home = quickScope(closeHref.split("?")[0] ?? "", PRACTISABLE);
    const candidates = [home, scope, ALL].filter(
      (s, i, all) => all.findIndex((other) => sameScope(other, s)) === i,
    );
    return candidates.map((s) => {
      const target = sittingPool(s);
      const keeps = flow === "test" ? testable(target) : itemsFor(target, mode, flow).length > 0;
      return {
        label: scopeName(dict, s) || dict.session.everything,
        href: sessionPath(locale, keeps ? { scope: s, mode, flow } : { scope: s }, closeHref),
        current: sameScope(s, scope),
      };
    });
  }

  // Keyed on the sitting: a choice in the sheet is a new sitting on the same
  // route, and without a key React would keep the old one's questions.
  const key = `${sittingKey({ scope, mode, goal, order })}|${flow}`;
  const kit = situationKit(locale, data);

  const beyond = flow === "test" ? [] : glossedOnly(itemsFor(adjacentPool(scope), mode, flow), glossary, tables);
  // A card run seats cards only (`use-sitting.ts`): nothing to send for the ladder.
  const ladder = flow === "test" || mode === "card" ? [] : glossedOnly(ladderItemsOf(items, [...data.bank.asked, ...data.bank.say]), glossary, tables);

  return <DrillLanguage locale={locale}><GlossSeed glosses={glossary && glossesIn([items, beyond, ladder], glossary)}><MeaningGate t={dict.meaning}>{flow === "test" ? (
    <TestSession
      key={key}
      items={items}
      words={exerciseWords(dict, locale)}
      sessionT={dict.session}
      closeHref={closeHref}
      about={about}
      sessionKey={sittingKey({ scope, mode })}
      kit={kit}
    />
  ) : (
    <PracticeSession
      key={key}
      packItems={items}
      words={exerciseWords(dict, locale)}
      sessionT={dict.session}
      streakT={dict.streak}
      closeHref={closeHref}
      about={about}
      sessionKey={sittingKey({ scope, mode, goal, order })}
      goal={goal}
      order={order}
      mode={mode}
      includeSaved={includesSaved(scope)}
      cover={coveredWords(scope)}
      scope={scope}
      beyondItems={beyond}
      ladderItems={ladder}
      catalog={CATALOG}
      levels={levelNames(dict.progressBy, data.course.entry)}
      scopeLabel={scope.kind === "all" ? undefined : scopeName(dict, scope)}
      widenHref={scope.kind === "all" ? undefined : sessionPath(locale, { scope: ALL, mode }, closeHref)}
      kit={kit}
      freshT={dict.learning.resume}
      leanTable={courseLean(data)}
    />
  )}</MeaningGate></GlossSeed></DrillLanguage>;
}

/** "Im Spital", "Im Spital · Karten", "Alles gemischt · Test" — the sitting in a few words. */
function chipLabel(dict: ReturnType<typeof getDictionary>, scope: Scope, mode: Mode, flow: Flow): string {
  const t = dict.practice;
  const what = scopeName(dict, scope) || dict.session.everything;
  if (flow === "test") return `${what} · ${t.flowTest}`;
  if (mode === "mixed") return what;
  return `${what} · ${modeLabels(t)[mode].label}`;
}
