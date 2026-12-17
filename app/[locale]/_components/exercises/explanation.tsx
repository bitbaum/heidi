"use client";

import Link from "next/link";
import { href } from "@/lib/i18n/routes";
import { wordPath } from "@/lib/domain/practice/slug";
import { fill } from "@/lib/i18n/fill";
import { askHeidi } from "@/lib/browser/ask";
import { useDisplay } from "../course/use-display";
import type { LessonId, PracticeItem } from "@/lib/domain/practice/types";
import { explanationFor } from "@/lib/domain/practice/explanation";
import { answerOf, questionOf } from "@/lib/domain/practice/answer";
import type { DisplayPhrase } from "@/lib/situations/display";
import { SessionLink } from "../session/links";
import { useExerciseWords } from "./words";
import { ForBridgeReaders, Meaning } from "../shared/meaning";
import { useMeaning } from "../shared/use-meaning";
import { shownText } from "@/lib/domain/meaning/meaning";
import { useState } from "react";
import { useAlwaysMeaning } from "../shared/dialect-first";
import { useSaved } from "../vocabulary/use-saved";
import { NotRight } from "../review/not-right";
import { articleBefore } from "@/lib/variety/elision";

/**
 * What a learner sees after answering: why, where it lives, and what next.
 *
 * Reported: "when i answr questions, i need to see explanations and be able to
 * practice it … explanation of words, grammar, or how it is said and how else
 * it could be said. if it's a word, synonyms, anonyms, word in context, short
 * text". Before this there was one line, in one of six places a question can
 * be answered, and none at all after a translate, a reveal or a card.
 *
 * FOUR PARTS, EACH ONLY WHEN IT HAS SOMETHING TRUE TO SAY. What to show is
 * decided by `explanationFor`, a pure function tested against every published
 * item; this file only draws it. So an empty labelled box — the interface
 * reporting on something that did not happen — cannot occur here.
 *
 *   Die Regel      the topic's rule AND its "where it catches" line, the same
 *                  words as the grammar page so the two cannot drift, with a
 *                  link to read more and one to drill exactly this.
 *   Im Gespräch    the line with the lines before and after it. A sentence
 *                  from a handover means something different alone.
 *   Das Wort       meaning, article, forms, example, the false-friend trap,
 *                  and where else it is said.
 *   Heidi          one tap to ask for other ways to say it, similar words and
 *                  the opposite, a short text, or a word-by-word breakdown.
 *
 * THE LAST PART IS THE MODEL, AND SAYS SO. Synonyms and short texts are not in
 * the packs and are not invented into them: both packs are unreviewed, and
 * forty synonyms per word written without a Zurich speaker would be unreviewed
 * content wearing the costume of reference. They arrive in the chat as an
 * ordinary message the learner sent — the rule `lib/browser/ask.ts` keeps —
 * and the note beneath the buttons says whose answer it will be.
 */
export function Explanation({
  item,
  mine,
  missed = false,
  compact = false,
}: {
  item: PracticeItem;
  /** The answer just given was wrong. Where the caller cannot tell (a turned card, a self-marked answer), false. */
  missed?: boolean;
  /** What the learner answered, when it differs from the right answer — quoted to Heidi. */
  mine?: string;
  /** In a long review list: folded behind one control instead of expanded. */
  compact?: boolean;
}) {
  const display = useDisplay();
  const { t, grammarT, situationsT, vocabularyT, learnT, notRightT, locale } = useExerciseWords();
  const e = explanationFor(item);
  const x = t.explain;
  const topic = e.topic ? grammarT.topics[e.topic as keyof typeof grammarT.topics] : undefined;
  const sceneTitle = e.scene ? situationsT.scenes[e.scene.id as keyof typeof situationsT.scenes]?.title : undefined;
  // Typed as the full record so a lesson id missing from `de.ts` is a type
  // error here rather than an empty paragraph on a French reader's screen.
  const lessons: Record<LessonId, string> = t.lessons;
  // A lesson sentence quotes meanings inside itself («… means «{means}»»), so
  // those slots go through the same rule as every other meaning on the page.
  const { show } = useMeaning();
  // Swiss German first: meanings of the word, its example and its other lines
  // wait behind one tap unless the learner asked to always see them.
  const { always, setAlways } = useAlwaysMeaning();
  const [opened, setOpened] = useState(false);
  // The button lives in the word part; with no word part there is nothing to tap, so nothing is hidden.
  const meanings = always || opened || !e.word;
  const saved = useSaved();
  const lessonSlots = e.lesson
    ? Object.fromEntries(
        Object.entries(e.lesson.slots).map(([slot, value]) => [
          slot,
          (slot === "means" || slot === "trap") && typeof value === "string" ? shownText(show(value)) : value,
        ]),
      )
    : {};

  const hasLesson = Boolean(e.listen || e.lesson);
  const lessonPart = (
    <>
      {/* FIRST, because it is the only part written for THIS question: the
          word the answer turned on, and the one-sentence reason. Everything
          below it is about the topic, the scene or the word in general. */}
      {(e.listen || e.lesson) && (
        <Part title={x.lessonTitle}>
          {e.listen && (
            <p className="text-sm leading-relaxed">
              <span className="text-fg-muted">{x.listenTitle}: </span>
              <span lang={display.tag} dir={display.dir} className="font-medium text-dialect">«{e.listen.word}»</span>{" "}
              <span lang={display.bridgeTag} className="text-fg-secondary">
                = <Meaning text={e.listen.means} />
              </span>
            </p>
          )}
          {e.lesson && (
            <p className="mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary">
              {fill(lessons[e.lesson.id], lessonSlots)}
            </p>
          )}
          {/* What carries to the next sentence: the same word in other lines
              of the course, and for a word with two meanings one line of the
              other (`Explanation.also`). */}
          {e.also &&
            [
              { title: x.alsoSame, lines: e.also.same },
              { title: x.alsoOther, lines: e.also.other },
            ]
              .filter((group) => group.lines.length > 0)
              .map((group) => (
                <div key={group.title} data-also className="mt-3">
                  <p className="text-sm text-fg-muted">{group.title}</p>
                  <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0">
                    {group.lines.map((line) => (
                      <li key={line.target} className="text-sm leading-snug">
                        <span lang={display.tag} dir={display.dir} className="text-dialect">«{line.target}»</span>
                        {meanings && (
                          <span lang={display.bridgeTag} className="text-fg-secondary">
                            {" — "}
                            <Meaning text={line.bridge} optional />
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
        </Part>
      )}

    </>
  );
  const rulePart = (
    <>
      {topic && e.topic && (
        <Part title={x.ruleTitle}>
          <p className="text-sm font-medium text-fg-primary">{topic.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{topic.rule}</p>
          <p className="mt-2 text-sm leading-relaxed text-fg-secondary">
            <span className="text-fg-muted">{x.watchTitle}: </span>
            {topic.watch}
          </p>
          <Links>
            {/* The trace link beside this already goes to the topic when the item
                CAME from it; a second link to the same page is noise. It stays
                for an item that is only explained by a topic — an article
                question traces to its noun, not to the article system. */}
            {item.source.kind !== "grammar" && (
              <Link href={`${href(locale, "grammar")}/${e.topic}`} className={LINK}>{x.moreOnTopic}</Link>
            )}
            <SessionLink locale={locale} scope={{ kind: "topic", id: e.topic }} className={LINK}>{x.practiseTopic}</SessionLink>
          </Links>
        </Part>
      )}

    </>
  );
  const wordPart = (
    <>
      {e.word && (
        <Part title={x.wordTitle}>
          <p className="text-sm">
            <span lang={display.tag} dir={display.dir} className="font-medium text-dialect">
              {e.word.article ? articleBefore(e.word.article) : ""}
              {e.word.target}
            </span>
            {meanings && (
              <span lang={display.bridgeTag} className="text-fg-secondary">
                {" — "}
                <Meaning text={e.word.bridge} />
              </span>
            )}
          </p>
          {/* A false friend of Standard German: only for a reader with German on the screen. */}
          {meanings && e.word.mistakenFor && (
            <ForBridgeReaders>
              <p lang={display.bridgeTag} className="mt-1 text-sm text-fg-muted">
                {fill(vocabularyT.mistakenForLabel, { assumed: e.word.mistakenFor })}
              </p>
            </ForBridgeReaders>
          )}
          {/* No side language on a drill screen: Zurich German and the reader's own, nothing else (DHE-21). */}
          {/* Said once: with a lesson above it is under the lesson's sentence. */}
          {e.word.forms && e.word.forms.length > 0 && (
            <p lang={display.tag} dir={display.dir} className="mt-1 text-sm text-fg-secondary">
              {e.word.forms.map((f) => f.target).join(" · ")}
            </p>
          )}
          {e.word.example && (
            <p className="mt-1 text-sm leading-relaxed">
              <span lang={display.tag} dir={display.dir} className="text-dialect">«{e.word.example.target}»</span>{" "}
              {meanings && (
                <span lang={display.bridgeTag} className="text-fg-muted">
                  <Meaning text={e.word.example.bridge} optional />
                </span>
              )}
            </p>
          )}
          {e.saidIn.length > 0 && (
            <p className="mt-2 text-sm text-fg-secondary">
              <span className="text-fg-muted">{x.saidInTitle}: </span>
              {e.saidIn.map((id, i) => (
                <span key={id}>
                  {i > 0 && " · "}
                  <Link href={`${href(locale, "situations")}/${id}`} className="text-link underline underline-offset-4 hover:text-accent">
                    {situationsT.scenes[id as keyof typeof situationsT.scenes]?.title ?? id}
                  </Link>
                </span>
              ))}
            </p>
          )}
          {/* The meaning on request, and the choice to always have it. */}
          {!always && !opened && (
            <button type="button" onClick={() => setOpened(true)} className="mt-2 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised" data-show-meaning>
              {x.showMeaning}
            </button>
          )}
          {meanings && (
            <label className="mt-2 flex min-h-11 items-center gap-2 text-sm text-fg-secondary">
              <input type="checkbox" checked={always} onChange={(event) => setAlways(event.target.checked)} className="h-5 w-5" />
              {x.alwaysMeaning}
            </label>
          )}
          {/* Anybody may say Heidi has this word wrong (`content_reviews`). */}
          <NotRight target={{ kind: "word", key: e.word.target }} t={notRightT} whyHref={`${href(locale, "dialect")}/how-we-know`} />
          <Links>
            {/* Keep it for later review (`lib/domain/saved`), with its example as context. */}
            {saved.ready && (
              <button
                type="button"
                aria-pressed={saved.isSaved(e.word.target)}
                onClick={() =>
                  saved.isSaved(e.word!.target)
                    ? saved.forget(e.word!.target)
                    : saved.save({ target: e.word!.target, bridge: e.word!.bridge, ...(e.word!.example ? { context: e.word!.example.target } : {}) })
                }
                className={LINK}
                data-save-word
              >
                {saved.isSaved(e.word.target) ? `✓ ${x.savedWord}` : x.saveWord}
              </button>
            )}
            {/* Somewhere to go deeper: the word's own page (all its forms, every
                line it is said in, and where it is attested). */}
            <Link href={`${href(locale, "vocabulary")}/${wordPath(e.word.target)}`} prefetch={false} className={LINK}>{x.wordPage}</Link>
            <SessionLink locale={locale} scope={{ kind: "group", id: e.word.group }} className={LINK}>{x.practiseWord}</SessionLink>
          </Links>
        </Part>
      )}

    </>
  );
  const morePart = (
    <>
      {e.scene?.phrase && (
        <Part title={sceneTitle ? `${x.contextTitle} · ${sceneTitle}` : x.contextTitle}>
          <ol className="flex flex-col gap-2">
            {e.scene.before && <Line phrase={e.scene.before} quiet />}
            <Line phrase={e.scene.phrase} />
            {e.scene.after && <Line phrase={e.scene.after} quiet />}
          </ol>
          <Links>
            {/* Same reason: a situation item's trace link is this page. */}
            {item.source.kind !== "situation" && (
              <Link href={`${href(locale, "situations")}/${e.scene.id}`} className={LINK}>{x.openScene}</Link>
            )}
            <SessionLink locale={locale} scope={{ kind: "scene", id: e.scene.id }} className={LINK}>{x.practiseScene}</SessionLink>
          </Links>
        </Part>
      )}

      {/* ALWAYS, because every question can be asked about. "Why" is the
          first thing somebody who just got it wrong wants, and it used to
          need a screenshot and a trip to the chat: the buttons here were
          only about the word or sentence in general, never about the
          answer they had just given. */}
      <Part title={x.askTitle}>
          <div className="flex flex-wrap gap-2">
            <Ask
              primary
              say={
                mine
                  ? fill(learnT.explainMine, { question: questionOf(item), mine, expected: answerOf(item) })
                  : fill(learnT.explainItem, { question: questionOf(item), expected: answerOf(item) })
              }
              label={learnT.explainLabel}
            />
            {(e.sentence ?? e.term) && (
              <Ask say={fill(learnT.otherWays, { text: (e.sentence ?? e.term)! })} label={learnT.otherWaysLabel} />
            )}
            {e.term && <Ask say={fill(learnT.similar, { word: e.term })} label={learnT.similarLabel} />}
            {e.term && <Ask say={fill(learnT.story, { word: e.term })} label={learnT.storyLabel} />}
            {e.sentence && <Ask say={fill(learnT.breakdown, { text: e.sentence })} label={learnT.breakdownLabel} />}
          </div>
          <p className="mt-2 max-w-measure text-xs leading-relaxed text-fg-muted">{learnT.aiNote}</p>
      </Part>
    </>
  );

  /**
   * SHORT FIRST, THE REST ONE TAP AWAY.
   *
   * A wrong answer used to open everything at once: the reason, the rule,
   * three lines of the scene, the word, and five buttons — two screens on a
   * phone, between the learner and the next question. The one part written
   * for THIS question (or, without one, the rule; without that, the word)
   * stays in sight; the rest and the questions to Heidi fold under «more on
   * this».
   */
  const hasRule = Boolean(topic && e.topic);
  const lead = hasLesson ? lessonPart : hasRule ? rulePart : wordPart;
  const more = (
    <div className="flex flex-col gap-5">
      {hasLesson && rulePart}
      {(hasLesson || hasRule) && wordPart}
      {morePart}
    </div>
  );

  if (!compact) {
    return (
      <div className="mt-5 border-t border-border-subtle pt-4">
        <div className="flex flex-col gap-5 empty:hidden">{lead}</div>
        <details className="group mt-1">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm text-link underline underline-offset-4 [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="transition-transform group-open:rotate-90">&rsaquo;</span>
            {t.fresh.more}
          </summary>
          <div className="mt-3">{more}</div>
        </details>
      </div>
    );
  }

  return (
    <details className="group mt-2">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm text-link underline underline-offset-4 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="transition-transform group-open:rotate-90">&rsaquo;</span>
        {x.show}
      </summary>
      <div className="mt-3 flex flex-col gap-5">
        {lessonPart}
        {rulePart}
        {wordPart}
        {morePart}
      </div>
    </details>
  );
}

const LINK = "inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent";

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="mb-2 font-mono text-caption uppercase tracking-caps text-fg-muted">{title}</h4>
      {children}
    </section>
  );
}

function Links({ children }: { children: React.ReactNode }) {
  return <div className="mt-1 flex flex-wrap gap-x-5 empty:hidden">{children}</div>;
}

function Line({ phrase, quiet = false }: { phrase: DisplayPhrase; quiet?: boolean }) {
  const display = useDisplay();
  return (
    <li className={quiet ? "opacity-70" : ""}>
      <p lang={display.tag} dir={display.dir} className={`text-sm leading-snug ${quiet ? "text-fg-secondary" : "font-medium text-dialect"}`}>
        {phrase.target}
      </p>
      <p lang={display.bridgeTag} className="text-sm leading-snug text-fg-muted">
        <Meaning text={phrase.bridge} optional />
      </p>
    </li>
  );
}

/** One tap: the question goes to Heidi as the learner's own visible message. */
function Ask({ say, label, primary = false }: { say: string; label: string; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => askHeidi(say)}
      className={`inline-flex min-h-11 items-center rounded-control border border-border-strong px-3 text-sm text-fg-primary transition-colors hover:bg-surface-sunk ${primary ? "font-medium" : ""}`}
    >
      {label}
    </button>
  );
}
