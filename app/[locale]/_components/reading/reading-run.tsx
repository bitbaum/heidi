"use client";

import Link from "next/link";
import { useState } from "react";
import { commitAnswer } from "@/lib/browser/record-answer";
import { readingStore } from "@/lib/browser/reading-store";
import { useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { plural } from "@/lib/i18n/plural";
import { NO_READING_LOG, logRead, nextText } from "@/lib/domain/reading/progress";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { SessionFrame } from "../session/frame";
import { CloseLink } from "../session/links";
import { Ending, ENDING_PRIMARY, ENDING_QUIET } from "../shared/ending";
import { QuestionView } from "./question-view";
import type { ShelfRow, ShownText } from "./reading-kit";
import { TextView } from "./text-view";
import { CorePointView } from "./core-point-view";
import { wantsCorePoint } from "@/lib/domain/reading/core-point";
import { savedStore } from "../vocabulary/use-saved";
import { add as addSaved } from "@/lib/domain/saved/collection";
import { EMPTY as NO_SAVED } from "@/lib/domain/saved/types";

type Props = {
  text: ShownText;
  /** The whole shelf, in its order, for the one next step. */
  shelf: readonly ShelfRow[];
  t: Dictionary["reading"];
  sessionT: Dictionary["session"];
  words: ExerciseWords;
  locale: Locale;
  /** `/reading` and `/situations`, in this reader's language. */
  listHref: string;
  situationsHref: string;
  /** The microphone's words: given where a text can end with «the core point in one sentence» (a retold article). */
  micT?: Dictionary["chat"];
};

/**
 * One text, on the session screen: read it, answer its questions, end.
 *
 * The text and then one question per screen, the gist first. The text is not
 * on the question screens. Each answer that is one of the course's own
 * questions goes into the practice ledger under that question's id
 * (`commitAnswer`), and when the last is answered the text is written to the
 * reading log with its count (`logRead`) — which is what the list reads its
 * «gelesen» and «wieder lesen» from.
 */
export function ReadingRun(props: Props) {
  const ready = useStorageReady();
  if (!ready) return <SessionFrame t={props.sessionT} closeHref={props.listHref} />;
  return (
    <ExerciseWordsProvider {...props.words}>
      <Run {...props} />
    </ExerciseWordsProvider>
  );
}

type Ended = { right: number; days: number; next: ShelfRow | undefined };

function Run({ text, shelf, t, sessionT, locale, listHref, situationsHref, micT }: Props) {
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const [ended, setEnded] = useState<Ended | null>(null);
  /** The score held while the learner says the core point; null outside that step. */
  const [core, setCore] = useState<number | null>(null);
  const original = micT && wantsCorePoint(text.original) ? text.original : undefined;
  const total = text.questions.length + 1 + (original ? 1 : 0);

  /** After the last question: a retold article asks for its core point first, anything else ends. */
  function questionsDone(score: number) {
    if (original) setCore(score);
    else finish(score);
  }

  function finish(score: number) {
    const now = new Date();
    const log = logRead(readingStore.read() ?? NO_READING_LOG, text.id, score, text.questions.length, now);
    readingStore.write(log);
    const entry = log[text.id]!;
    setEnded({ right: score, days: Math.max(1, Math.round((entry.due - entry.at) / 86_400_000)), next: nextText(shelf, log, now, text.id) });
  }

  function answered(isRight: boolean) {
    const question = text.questions[at - 1];
    if (question?.item) commitAnswer({ item: question.item, outcome: isRight ? "right" : "wrong", first: true, kind: "taught" });
    // A word missed in a text Heidi wrote goes into the review queue (the kept words), with its sentence.
    if (!isRight && question?.keep) savedStore.write(addSaved(savedStore.read() ?? NO_SAVED, { ...question.keep, savedAt: new Date().toISOString() }));
    const score = right + (isRight ? 1 : 0);
    setRight(score);
    if (at >= text.questions.length) questionsDone(score);
    else setAt(at + 1);
  }

  if (ended) {
    const of = text.questions.length;
    const next = ended.next;
    const toSituation = text.scene ? `${situationsHref}/${text.scene}` : null;
    return (
      <SessionFrame t={sessionT} closeHref={listHref} scrollKey="ending" bleed>
        <Ending
          light="lakeDay"
          dark="limmatNight"
          kicker={`${t.ending.kicker} · ${text.title}`}
          title={of > 0 ? fill(t.ending.score, { right: String(ended.right), of: String(of) }) : t.ending.kicker}
          line={`${plural(t.ending.words, text.words, locale)} ${plural(t.ending.comeBack, ended.days, locale)}`}
          mark={
            next ? (
              <div data-next-text>
                <p className="kicker mb-1">{t.ending.next}</p>
                <p lang={next.lang} className="mb-0 font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
                  {next.title}
                </p>
                <p className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">
                  {next.origin} · {next.facts}
                </p>
              </div>
            ) : (
              <p className="mb-0 max-w-measure text-base text-fg-secondary">{t.ending.allRead}</p>
            )
          }
          primary={
            next ? (
              <Link href={`${listHref}/${next.id}`} replace className={ENDING_PRIMARY}>
                {t.ending.nextText} →
              </Link>
            ) : toSituation ? (
              <Link href={toSituation} className={ENDING_PRIMARY}>
                {t.ending.toSituation} →
              </Link>
            ) : (
              <CloseLink href={listHref} className={ENDING_PRIMARY}>
                {t.ending.toList}
              </CloseLink>
            )
          }
          secondary={
            next && toSituation ? (
              <Link href={toSituation} className={ENDING_QUIET}>
                {t.ending.toSituation}
              </Link>
            ) : next || toSituation ? (
              <CloseLink href={listHref} className={ENDING_QUIET}>
                {t.ending.toList}
              </CloseLink>
            ) : undefined
          }
        />
      </SessionFrame>
    );
  }

  if (core !== null && original && micT) {
    return (
      <SessionFrame t={sessionT} closeHref={listHref} progress={{ n: total, done: total - 1, total, label: t.corePoint.kicker }} scrollKey="core-point">
        <CorePointView original={original} t={t.corePoint} micT={micT} locale={locale} onDone={() => finish(core)} />
      </SessionFrame>
    );
  }

  const question = text.questions[at - 1];
  return (
    <SessionFrame
      t={sessionT}
      closeHref={listHref}
      progress={{ n: at + 1, done: at, total, label: at === 0 ? t.textStep : fill(t.progress, { n: String(at), total: String(text.questions.length) }) }}
      scrollKey={String(at)}
    >
      {at === 0 || !question ? (
        <TextView text={text} t={t} onDone={() => (text.questions.length > 0 ? setAt(1) : questionsDone(0))} />
      ) : (
        <QuestionView key={question.id} question={question} t={t} onAnswer={answered} />
      )}
    </SessionFrame>
  );
}
