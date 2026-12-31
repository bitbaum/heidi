import type { Metadata } from "next";
import Link from "next/link";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { GRAMMAR_BANDS } from "@/lib/variety/bands";
import { BandHeader, Shell } from "../_components/shell/page-shell";
import { CourseNote } from "../_components/course/course-note";
import { Meaning } from "../_components/shared/meaning";
import { PracticeInstead } from "../_components/shared/practice-instead";
import { SessionLink } from "../_components/session/links";
import { inTaughtLanguage } from "@/lib/i18n/dictionaries/course-topics";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { itemsInScope, type DRILL_SKILLS } from "@/lib/domain/practice/scope";

/** The drills that ask a grammar pattern (`DRILL_SKILLS`): what a course without grammar pages still offers. */
const GRAMMAR_DRILLS = ["articles", "forms"] as const satisfies readonly (typeof DRILL_SKILLS)[number][];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "grammar", { title: dict.grammar.title, description: dict.grammar.lead });
}

/**
 * Grammar, as a map rather than a scroll.
 *
 * WHAT WAS WRONG WITH THE OLD PAGE, stated plainly because it was mine and it
 * shipped: eight topics, one under the other, every one of them fully expanded,
 * about four screens of reading with no way to see the shape of it. A reader
 * who wanted `am-progressive` scrolled past five things they had not asked for;
 * a reader who wanted to know what Zurich German is LIKE got no overview at
 * all, because an overview is precisely what a list of full sections is not.
 *
 * THE STRUCTURE IS NOT INVENTED FOR THE REDESIGN. The page's own lead has
 * claimed this division since it was written — "first what makes a sentence
 * fail completely, then what you understand but would never say yourself" —
 * and that claim was carried entirely by the ORDER of the list. It is now a
 * field on the topic (`band`), two headed sections, and a sentence each saying
 * what the band is for. The argument was always there; it just was not visible.
 *
 * EACH CARD SHOWS ITS FIRST CONTRAST. A title and a rule is a table of
 * contents, and a table of contents for eight things is not worth a page. One
 * pair of forms — `Ich bi geschter hei gange.` beside `Ich ging gestern nach
 * Hause.` — is the whole topic in miniature, and some readers will not need to
 * click at all. That is a success rather than a lost pageview.
 */
export default async function GrammarPage({ params }: { params: Promise<{ locale: string }> }) {
  const course = await pageCourseData();
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.grammar;

  // A pack that has written no topics renders no topics, rather than a page
  // promising grammar it does not have. It says so, and offers what the course
  // does ask about grammar: the drills on one pattern (articles, verb forms),
  // counted from its own bank, or practice where it has none of them. The
  // menu does not offer the page (`course/offers.ts`); a link from elsewhere
  // still lands somewhere honest.
  const topics = course.display.grammar.filter((topic) => topic.id in t.topics);
  if (topics.length === 0) {
    const drills = GRAMMAR_DRILLS.map((id) => ({ id, count: itemsInScope(course.bank.asked, { kind: "skill", id }).length })).filter((drill) => drill.count > 0);
    return (
      <Shell>
        <BandHeader tone="sky" title={t.title} lead={t.none.lead} />
        {drills.length > 0 ? (
          <section aria-labelledby="grammar-drills" className="pb-16 pt-8" data-grammar-none>
            <p id="grammar-drills" className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.none.drills}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {drills.map(({ id, count }) => (
                <li key={id}>
                  <SessionLink
                    locale={locale}
                    scope={{ kind: "skill", id }}
                    className="inline-flex min-h-12 items-center gap-2 rounded-control border border-border-strong px-5 font-medium text-fg-primary transition-colors hover:bg-surface-raised"
                  >
                    {dict.progressBy.skills[id]}
                    <span className="tabular-nums text-fg-muted">{count}</span>
                  </SessionLink>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <PracticeInstead practiceHref={href(locale, "practice")} label={dict.nav.quickPractice} />
        )}
      </Shell>
    );
  }

  return (
    <Shell>
      <BandHeader tone="sky" title={t.title} lead={t.lead} />
      {/* The rules are whole paragraphs: a reader the course is not written for is told which language they are in, here too. */}
      <CourseNote locale={locale} course={course.course.id} t={dict.settings.course} className="mt-6" />

      <div className="flex flex-col gap-14 pt-4">
        {GRAMMAR_BANDS.map((band) => {
          const inBand = topics.filter((topic) => topic.band === band);
          // A band with nothing in it is not an empty heading — it is absent.
          // A pack may legitimately put every topic in one of the two.
          if (inBand.length === 0) return null;
          const words = t.bands[band];

          return (
            <section key={band} id={band} className="scroll-mt-anchor">
              <h2 className="subhead">
                {words.title}
              </h2>
              <p className="mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">{words.lead}</p>

              {/* `grid-cols-safe` on the one-column base, per AGENTS.md. The
                  cards hold dialect sentences nobody on this side chose the
                  line breaks for, which is exactly when an `auto` track takes
                  its minimum from the longest unbreakable run. */}
              <ul className="mt-8 grid grid-cols-safe divide-y divide-border-subtle border-y border-border-subtle">
                {inBand.map((topic) => {
                  const topicWords = t.topics[topic.id as keyof typeof t.topics];
                  const first = topic.examples[0];
                  const taught = (part: "title" | "rule") => (inTaughtLanguage(course.course.id, topic.id, part) ? course.display.tag : undefined);

                  const askable = course.pool.practisable.topic.includes(topic.id);

                  return (
                    /*
                      A ROW WITH TWO DESTINATIONS, not one link — and not a
                      box: the topics are a list, separated by hairlines like
                      every other list here. The whole card used to be one `<Link>`, which is
                      the simplest thing that works right up to the moment the
                      card needs a SECOND destination — and nesting an anchor
                      inside an anchor is invalid, unreachable by keyboard, and
                      read as one control by a screen reader.
                    */
                    <li
                      key={topic.id}
                      className="group flex min-w-0 max-w-measure flex-col py-6"
                    >
                      <h3 className="font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
                        <Link
                          lang={taught("title")}
                          href={`${href(locale, "grammar")}/${topic.id}`}
                          className="hover:text-accent focus-visible:text-accent"
                        >
                          {topicWords.title}
                        </Link>
                      </h3>
                      <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary" lang={taught("rule")}>{topicWords.rule}</p>

                      {first && (
                        <p className="mb-0 mt-3 text-base leading-snug">
                          <span lang={course.display.tag} dir={course.display.dir} className="font-medium text-dialect">
                            {first.target}
                          </span>
                          <br />
                          <span lang={course.display.bridgeTag} className="text-fg-muted">
                            <Meaning text={first.bridge} />
                          </span>
                        </p>
                      )}

                      {/* The second destination, and the reason this stopped
                          being one big link: practising a topic took two
                          clicks and a page load, when it is the thing most
                          people came to the index to do. */}
                      {askable && (
                        <p className="mb-0 mt-2">
                          <SessionLink
                            locale={locale}
                            scope={{ kind: "topic", id: topic.id }}
                            className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
                          >
                            {t.practiseTopic}
                          </SessionLink>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </Shell>
  );
}
