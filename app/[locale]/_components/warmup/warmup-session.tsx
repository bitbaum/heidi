"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady, useStoreWriter } from "@/lib/browser/store";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { OPENER } from "@/lib/domain/warmup/ladder";
import { LENGTH, nextQuestion, sceneLookup, type WarmupAnswer } from "@/lib/domain/warmup/run";
import { QuestionCard } from "../exercises/question-card";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { commitAnswer } from "@/lib/browser/record-answer";
import { warmupStore } from "@/lib/browser/warmup-store";
import { useSetupDoor } from "../profile/use-setup-door";
import { Result } from "./warmup-result";
import { SessionFrame } from "../session/frame";
import { CloseLink } from "../session/links";
import { Actions, PRIMARY } from "../exercises/actions";

/**
 * The warm-up, start to portrait. The rules live in `lib/domain/warmup/run.ts`;
 * this only asks, records and shows.
 *
 * Every answer is also practice: it goes into the learner model and the
 * seen-questions history exactly as a drill answer would (`commitAnswer`), so
 * the first real session starts where the warm-up found the gaps instead of
 * from zero.
 *
 * TWO PLACES. On `/warmup` (`surface: "page"`) it is the invitation or, once
 * done, the result — and the button opens the session screen. The eight lines
 * themselves are asked on `/warmup/session` (`surface: "session"`), full
 * screen like every other exercise, and the result closes the run there.
 */
export function WarmupSession({
  items,
  t,
  words,
  sessionT,
  surface,
  sessionHref,
  closeHref,
}: {
  items: readonly PracticeItem[];
  t: Dictionary["warmup"];
  /** The words the question cards read (`exercises/words.tsx`). */
  words: ExerciseWords;
  sessionT: Dictionary["session"];
  surface: "page" | "session";
  /** The session screen, for the page's buttons. */
  sessionHref: string;
  /** Where the session screen closes to. */
  closeHref: string;
}) {
  const { situationsT, locale } = words;
  const ready = useStorageReady();
  // A newcomer's first «Fertig» opens the profile setup, once (`useSetupDoor`).
  const door = useSetupDoor(locale, closeHref);
  const record = useBrowserStore(warmupStore);
  const writeRecord = useStoreWriter(warmupStore);

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const sceneOf = useMemo(() => sceneLookup(items), [items]);

  /**
   * Null when not running. The session screen opens running: it was opened
   * to play, and the first line is always the same opener, so the server and
   * the browser agree on WHICH question it is.
   *
   * They do not agree on how it is laid out, and cannot: `QuestionCard`
   * shuffles the options with `Math.random()` when it mounts. So the card
   * itself waits for `ready` below — see the note there.
   */
  const [answers, setAnswers] = useState<WarmupAnswer[] | null>(surface === "session" ? [] : null);
  const [current, setCurrent] = useState<string | null>(surface === "session" ? OPENER : null);
  /** The result shown on the session screen is this run's, never an older one. */
  const [finishedHere, setFinishedHere] = useState(false);

  function start() {
    setAnswers([]);
    setCurrent(nextQuestion([], sceneOf));
    setFinishedHere(false);
  }

  function answer(id: string, outcome: "right" | "wrong" | "skipped") {
    const item = byId.get(id);
    if (!item || !answers) return;
    // History, model, memory and the day, by the one rule every sitting
    // follows (`record.ts`). A warm-up line is asked once, so every answer is
    // a first answer; and the day counts from the first line, not the eighth.
    commitAnswer({ item, outcome, first: true, kind: "taught" });

    const next = [...answers, { id, right: outcome === "right" }];
    const following = nextQuestion(next, sceneOf);
    if (following) {
      setAnswers(next);
      setCurrent(following);
      return;
    }
    // The dialect answer survives a second run: somebody who said no once
    // should not be asked again just for playing twice.
    writeRecord.write({
      at: new Date().toISOString(),
      answers: next,
      ...(record?.dialect ? { dialect: record.dialect } : {}),
    });
    setAnswers(null);
    setCurrent(null);
    setFinishedHere(true);
  }

  const result = record ? (
    <Result
      record={record}
      sceneOf={sceneOf}
      t={t}
      situationsT={situationsT}
      locale={locale}
      again={surface === "session" ? { onClick: start } : { href: sessionHref }}
      onDecline={() => writeRecord.write({ ...record, dialect: "declined" })}
      onAccept={() => writeRecord.write({ ...record, dialect: "accepted" })}
    />
  ) : null;

  if (surface === "page") {
    // Nothing until storage is readable, so a returning visitor does not see
    // the intro flash before their result.
    if (!ready) return <div className="min-h-64" aria-hidden="true" />;
    return (
      result ?? (
        <div className="max-w-measure rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
          <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.facts}</p>
          <Link
            href={sessionHref}
            className="mt-4 inline-flex min-h-12 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90"
          >
            {t.start} →
          </Link>
        </div>
      )
    );
  }

  const item = current ? byId.get(current) : undefined;
  const n = (answers?.length ?? 0) + 1;
  const progress = n > LENGTH ? t.bonus : fill(t.progress, { n: String(n), total: String(LENGTH) });

  if (answers && item) {
    return (
      <SessionFrame
        t={sessionT}
        closeHref={closeHref}
        progress={{ n: Math.min(answers.length + 1, LENGTH), done: Math.min(answers.length, LENGTH - 1), total: LENGTH, label: progress }}
        scrollKey={item.id}
      >
        {/* The bar above counts to eight; the bonus line is the one it cannot say. */}
        {n > LENGTH && <p className="mb-3 font-mono text-caption uppercase tracking-caps text-fg-muted">{progress}</p>}
        {/* ONLY IN THE BROWSER. This is the one sitting whose first card is in
            the server's HTML — practice and the test start after storage is
            read or a button is pressed — and the card draws its option order
            from `Math.random()`. The server drew one order, the browser
            another, and React reported error #418 on every visit and threw
            the server's card away. The frame and the progress bar are the
            same on both sides and stay in the HTML; the card mounts once. */}
        {ready && (
          <ExerciseWordsProvider {...words}>
            <QuestionCard key={item.id} item={item} reveal="now" onAnswer={answer} onRecall={() => {}} />
          </ExerciseWordsProvider>
        )}
      </SessionFrame>
    );
  }

  return (
    <SessionFrame t={sessionT} closeHref={closeHref} scrollKey="result">
      {finishedHere && result}
      {finishedHere && result && (
        <Actions>
          <CloseLink href={door} className={`${PRIMARY} inline-flex items-center justify-center`}>
            {sessionT.finish}
          </CloseLink>
        </Actions>
      )}
    </SessionFrame>
  );
}
