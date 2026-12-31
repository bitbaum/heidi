import type { Metadata } from "next";
import { NotRight } from "../../../_components/review/not-right";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { domainOf, sceneById } from "@/lib/situations/display";
import { SOURCES, shortCitation, type SourceId } from "@/lib/research/sources";
import { conventionOf } from "@/lib/situations/conventions";
import { askableLines as askableLinesOf } from "@/lib/domain/practice/situation-strength";
import { SituationStrength } from "../../../_components/situations/situation-strength";
import { SessionLink } from "../../../_components/session/links";
import { PageHeader, Shell } from "../../../_components/shell/page-shell";
import { SourceList } from "../../../_components/shared/source-list";
import { pageMetadata } from "@/lib/config/seo";
import { GlossSeed, Meaning } from "../../../_components/shared/meaning";
import { learnerLanguage } from "@/lib/domain/meaning/meaning";
import { glossesIn } from "@/lib/domain/meaning/seed";
import { glossaryOf } from "@/lib/variety/gloss";
import { glossLocales, loadGlosses } from "@/lib/variety/packs/glosses";
import { LineVoices, PlayLine } from "../../../_components/situations/line-voices";
import { ListenLine } from "../../../_components/voice/listen-line";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { defaultCourseData } from "@/lib/course/data";

/**
 * Every scene, in every language, at build time. There are six of them and
 * they change when a pack changes, which is to say rarely.
 */
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => defaultCourseData().scenes.map((scene) => ({ locale, id: scene.id })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  const words = dict.situations.scenes[id as keyof typeof dict.situations.scenes];
  if (!words) return pageMetadata(raw, `situations/${id}/lines`, { title: dict.situations.title, noindex: true });

  return pageMetadata(raw, `situations/${id}/lines`, { title: `${words.title}: ${dict.situationRun.brief.allLines}`, description: words.scene });
}

/**
 * One scene, and the lines that occur in it: the reference list.
 *
 * NOT THE DEFAULT ANY MORE. `/situations/<id>` is the guided run's opener; a
 * list of twenty sentences with their German was a page to read, and nobody
 * knew what to do with it. It is one quiet link away from that opener, for
 * the reader who wants to see everything before or after.
 *
 * THE ORDER ON THE PAGE IS THE ORDER IN THE PACK, which is the order the
 * moment unfolds — a handover starts with who slept and ends with what you are
 * being asked to do. Sorting these alphabetically, or grouping the `hear` lines
 * away from the `say` ones, would throw away the only structure a scene has and
 * turn it back into the vocabulary list this page exists to not be.
 *
 * WHICH WAY EACH LINE TRAVELS IS MARKED, AND THAT IS THE WHOLE DESIGN.
 * A learner skimming this before a shift needs to know instantly whether a
 * sentence is one they must recognise or one they might have to produce, and
 * those are different kinds of work. The marker is a word rather than a colour,
 * because a colour is unreadable to some readers and meaningless to the rest
 * without a legend nobody reads.
 *
 * THE GRAMMAR LINKS ARE THE POINT OF THE WHOLE MODULE. A reference section
 * cannot manufacture a reason to read it; a learner who has just failed to
 * follow «Si isch am warte» has one. So every line that turns on a topic says
 * so and links there, and the scene collects them at the end as "what keeps
 * coming up here" — which is a syllabus derived from the material rather than
 * imposed on it.
 */
export default async function SceneLinesPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const course = await pageCourseData();
  const { locale: raw, id } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const t = dict.situations;

  const scene = sceneById(id, course.scenes);
  const words = scene ? t.scenes[scene.id as keyof typeof t.scenes] : undefined;
  // Both halves of the join, because either one missing is a page with a
  // heading and nothing under it — the failure the contract test also catches,
  // but a build-time test cannot help a request for a scene that never existed.
  if (!scene || !words) notFound();

  const domain = domainOf(scene, course.domains);
  const domainWords = domain ? t.domains[domain.id as keyof typeof t.domains] : undefined;

  // Cited per scene rather than per line: every line in a pack currently names
  // the same dictionary, and six identical citations under six sentences is
  // noise rather than rigour. The id lives on each phrase so this stays true
  // by construction when a second source appears.
  // The lines' own sources, then what their conventions rest on: a sentence
  // about manners is listed where a reader looks for what the page stands on.
  const sources = [
    ...new Set([...scene.phrases.map((p) => p.source), ...scene.phrases.flatMap((p) => conventionOf(p.convention)?.sources ?? [])]),
  ].filter((s): s is SourceId => s in SOURCES);

  /**
   * Whether a scoped sitting on this scene would have anything in it.
   *
   * Its `hear` lines become practice items (`situationItems`) and so do the
   * words said in it (`pool.ts`); a scene with neither would produce none,
   * and a button leading to an empty session is worse than no button.
   */
  const askable = course.pool.practisable.scene.includes(scene.id);

  /**
   * WHICH lines can be asked, for the strength panel's denominator.
   *
   * Read off the generated items rather than off `phrases.length`, so the
   * figure a learner is measured against is exactly the set of questions this
   * build can put to them. Counting lines that never become a question would
   * put a ceiling under 100% on every scene and silently call it their fault.
   */
  const askableLines = [...(askableLinesOf(course.bank.items).get(scene.id) ?? [])].sort((a, b) => a - b);

  const language = learnerLanguage(locale, glossLocales(course.course.id));
  const glosses = language ? await loadGlosses(course.course.id, language).catch(() => null) : null;
  const glossary = glosses ? glossaryOf(glosses) : null;

  return (
    <GlossSeed glosses={glossary && glossesIn(scene.phrases, glossary)}>
    <Shell>
      <PageHeader eyebrow={domainWords?.title} title={words.title} lead={words.scene} />

      {/* Once, calmly: what has been checked, and what has not. */}
      {domain && !domain.nativeReviewed && (
        <p className="mt-6 max-w-measure text-sm leading-relaxed text-fg-muted">
          {dict.situationRun.review[scene.review.state]} {t.verified}
        </p>
      )}

      <LineVoices scene={scene.id}>
      <ul className="mt-10 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
        {scene.phrases.map((phrase, index) => {
          const topic = phrase.grammar
            ? dict.grammar.topics[phrase.grammar as keyof typeof dict.grammar.topics]
            : undefined;

          const convention = conventionOf(phrase.convention);
          const habitText = convention
            ? (dict.situationRun.follow.conventions as Record<string, string | undefined>)[convention.id]
            : undefined;
          const habit =
            convention && habitText
              ? {
                  text: habitText,
                  sources: convention.sources
                    .filter((id): id is SourceId => id in SOURCES)
                    .map((id) => ({ id, url: SOURCES[id].url, short: shortCitation(id) })),
                }
              : undefined;

          return (
            <li key={phrase.target} className="min-w-0 py-5">
              {/* One column on a phone, two from `sm`. The label column is
                  fixed and the text column is `minmax(0,1fr)` via
                  `grid-cols-safe` at the base — a flex item refuses to shrink
                  below its content unless told to, and these are long
                  sentences nobody on this side wrote the line breaks for. */}
              <div className="grid grid-cols-safe gap-x-6 gap-y-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
                <p className="font-mono text-caption uppercase tracking-caps text-fg-muted sm:pt-1">
                  {phrase.direction === "hear" ? t.hear : t.say}
                </p>

                <div className="min-w-0">
                  <p
                    lang={course.display.tag} dir={course.display.dir}
                    className="wrap-anywhere font-heading text-lg font-semibold leading-snug tracking-display text-dialect"
                  >
                    {phrase.target}
                  </p>
                  <p lang={course.display.bridgeTag} className="mt-1 wrap-anywhere text-base leading-snug text-fg-secondary">
                    <Meaning text={phrase.bridge} />
                  </p>
                  <PlayLine line={index} label={t.voice} />
                  {/* The course's voice, where it speaks the course's language: every line, said and heard, since a line to say is one to hear first. */}
                  <ListenLine line={{ target: phrase.target, bridge: phrase.bridge }} t={dict.voice} labelled={index === 0} />
                  <NotRight target={{ kind: "line", scene: scene.id, line: index }} t={dict.notRight} whyHref={`${href(locale, "dialect")}/how-we-know`} />

                  {habit && (
                    <p data-convention className="mt-3 max-w-measure text-sm leading-relaxed text-fg-secondary">
                      <span className="mb-1 block font-mono text-caption uppercase tracking-caps text-fg-muted">{dict.situationRun.follow.convention}</span>
                      {habit.text}{" "}
                      {habit.sources.map((source, index) => (
                        <span key={source.id}>
                          {index > 0 && ", "}
                          <a href={source.url} rel="noreferrer" className="text-link underline underline-offset-4 hover:text-accent">
                            {source.short}
                          </a>
                        </span>
                      ))}
                    </p>
                  )}

                  {phrase.grammar && topic && (
                    <p className="mt-2 text-sm leading-relaxed">
                      <Link
                        href={`${href(locale, "grammar")}/${phrase.grammar}`}
                        className="text-link underline underline-offset-4 hover:text-accent"
                      >
                        {topic.title}
                      </Link>
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      </LineVoices>

      <SituationStrength
        scene={scene.id}
        askable={askableLines}
        lines={scene.phrases.map((p) => p.target)}
        certificate={dict.certificate}
        t={t}
        locale={locale}
      />

      {scene.topics.length > 0 && (
        <section aria-labelledby="topics" className="mt-12">
          <h2
            id="topics"
            className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary"
          >
            {t.grammarLabel}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {scene.topics.map((topicId) => {
              const topic = dict.grammar.topics[topicId as keyof typeof dict.grammar.topics];
              if (!topic) return null;
              return (
                <li key={topicId}>
                  <Link
                    href={`${href(locale, "grammar")}/${topicId}`}
                    className="inline-flex rounded-control border border-border-subtle px-3 py-1.5 text-sm text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary"
                  >
                    {topic.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* The way out of a reference page and into being asked, which is the
          half of the product that decides whether anybody comes back. The
          practice session already draws on the pack's rules, grammar examples
          and vocabulary — and now on these lines too. */}
      <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border-subtle pt-8">
        {/* Scoped to THIS scene, which is what the button always implied and
            did not do: it used to open the general drill, where eight
            questions from the whole pack might include one of these ten lines.
            A reader who has just worked through a handover and presses
            "practise" means the handover. */}
        {askable && (
          <SessionLink
            locale={locale}
            scope={{ kind: "scene", id: scene.id }}
            className="inline-flex items-center rounded-control bg-action px-5 py-2.5 text-sm font-semibold text-on-action transition-opacity hover:opacity-90"
          >
            {t.practiseLabel}
          </SessionLink>
        )}
        <Link
          data-page-back
          href={`${href(locale, "situations")}/${scene.id}`}
          className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
        >
          ← {words.title}
        </Link>
      </div>
      <SourceList locale={locale} title={dict.dialect.sourcesTitle} ids={sources} className="mt-14 border-t border-border-subtle pt-8" />
</Shell>
    </GlossSeed>
  );
}
