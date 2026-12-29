import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { SOURCES, type SourceId } from "@/lib/research/sources";
import { href } from "@/lib/i18n/routes";
import { BandHeader, Shell } from "../../_components/shell/page-shell";
import { VocabularyBrowser } from "../../_components/vocabulary/vocabulary-browser";
import { vocabRows } from "../rows";
import { DialectSwitch } from "../../_components/vocabulary/dialect-switch";
import { SourceList } from "../../_components/shared/source-list";
import { pageMetadata } from "@/lib/config/seo";
import { MasteryList } from "../../_components/mastery/mastery-list";
import { leanPlan } from "@/lib/domain/mastery/mastery";
import { SessionLink } from "../../_components/session/links";
import { wordsScope } from "@/lib/domain/practice/scope";
import { pageCourseData, pageDictionary } from "@/lib/course/request";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "vocabulary", { title: dict.vocabulary.title, description: dict.vocabulary.lead });
}

/**
 * The words that buy the most comprehension, in the order worth learning them,
 * and a way to learn them.
 *
 * WHAT A LEARNER COMES HERE FOR is one of three things, in this order of
 * frequency: "what should I learn next", "do I know these yet", and "what did
 * that word mean". The page used to answer only the last, as 226 rows of word,
 * gloss and up to seventeen scene links each — twenty-three thousand pixels on
 * a phone, sorted by part of speech, with no way to tell which word mattered.
 *
 * So, top to bottom:
 *
 *   NEXT. The ten most useful words this learner does not know yet, named, and
 *   one button that opens a sitting on exactly those. Everything else on the
 *   page is secondary to that button.
 *
 *   THE LIST, RANKED. By how often a word is heard in the scenes and whether a
 *   German reader could guess it (`lib/domain/vocabulary/rank.ts`) — so reading
 *   down it is reading in the order worth learning, and the guessable words
 *   sit together at the end under a heading that says why. A group is a
 *   filter, not a chapter.
 *
 *   ONE LINE PER WORD, the detail on demand. Word, meaning, the trap if there
 *   is one (it has to arrive in the same glance), and the keep button. A
 *   sentence, the forms and where it is said open under the row.
 *
 * THE DIRECTION IS DIALECT → GERMAN and the page still says so, because the
 * same pair read the other way would contradict the Swiss Standard German
 * gate: this page says *Velo* means *Fahrrad*, and that gate flags *Fahrrad*
 * as Germany's word. Both are right and they face opposite ways.
 */
export default async function VocabularyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.vocabulary;
  // The request's course (A06), and its groups in the order ties are broken and the filter lists them.
  const data = await pageCourseData();
  const DISPLAY = data.display;
  const GROUPS = DISPLAY.vocabularyGroups;

  const sources = DISPLAY.vocabularySources.filter((s): s is SourceId => s in SOURCES);

  const rows = vocabRows(locale, dict, data);
  const relations = data.bank.asked.flatMap((item) =>
    item.kind === "meaning" && item.relation && item.source.kind === "word" ? [item.source.word] : [],
  );

  return (
    <Shell>
      <BandHeader tone="sky" title={t.title} lead={t.lead} note={t.note} />

      {/* The same words as other dialects say them (`vocabulary/dialects/<area>`): only a course with dialect areas has other dialects. */}
      {DISPLAY.areas.length > 0 && <DialectSwitch locale={locale} title={t.dialects.switchLabel} lead={t.dialects.switchLead} />}

      {relations.length > 0 && (
        <SessionLink locale={locale} scope={wordsScope(relations)} className="mt-6 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {t.wordRelations}
        </SessionLink>
      )}

      {/* How well each group holds, by the same measure as a situation page (`docs/mastery.md`). */}
      <div className="mt-8">
        <MasteryList
          t={dict.mastery}
          rows={GROUPS.flatMap((group) => {
            const plan = data.mastery.planFor(`groups:${group}`);
            return plan ? [{ key: `groups:${group}`, title: (t.groups as Record<string, string>)[group] ?? group, plan: leanPlan(plan) }] : [];
          })}
        />
      </div>

      <VocabularyBrowser
        rows={rows}
        groups={GROUPS.filter((group) => rows.some((w) => w.group === group)).map((group) => ({
          id: group,
          // A group the pack declares and a dictionary does not label fails
          // `lib/variety/vocabulary.test.ts`, not this page.
          title: (t.groups as Record<string, string>)[group] ?? group,
        }))}
        t={t}
        chatT={dict.chat}
        persons={dict.practice.persons}
        locale={locale}
        portalHref={href(locale, "")}
      />

      <SourceList locale={locale} title={dict.dialect.sourcesTitle} ids={sources} className="mt-14 border-t border-border-subtle pt-8" />
    </Shell>
  );
}
