"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { DISPLAY } from "@/lib/variety/display";
import { useStoreWriter } from "@/lib/browser/store";
import { inCourse, recallItems } from "@/lib/domain/practice/generate";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { inMode, sessionSize, type Mode } from "@/lib/domain/practice/mode";
import { QuestionCard } from "./exercises/question-card";
import { CloseLink } from "./session/links";
import { Actions, PRIMARY, SECONDARY } from "./exercises/actions";
import { SessionFrame } from "./session/frame";
import { NO_HISTORY, remember } from "@/lib/domain/practice/history";
import { restore, type SavedSession } from "@/lib/domain/practice/resume";
import { historyStore, memoryStore, modelStore, sessionStore } from "./practice-stores";
import { Trace } from "./exercises/chrome";
import { recapOf } from "@/lib/domain/practice/answer";
import { orderSession, requeue, sittingProgress, summarise } from "@/lib/domain/practice/session";
import { EMPTY_MODEL, observe } from "@/lib/domain/practice/model";
import { NO_MEMORY, comingBack, scheduleAnswer } from "@/lib/domain/practice/memory";
import { plural } from "@/lib/i18n/plural";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { useSaved } from "./use-saved";
import { useGrade } from "./use-review";
import { recordPractice } from "./streak-store";
import { readHistoryView, readMemoryView, readModelView, useHistoryView, useMemoryView } from "./sync-stores";
import { SittingCelebration } from "./sitting-celebration";
import { Momentum } from "./exercises/chrome";
import { seeded } from "@/lib/domain/practice/random";
import { Meaning } from "./meaning";

/**
 * A practice sitting, on the session screen (`session/frame.tsx`) — the first
 * place in this product where the learner is asked eight things in a row.
 *
 * WHY THE PACK'S ITEMS ARRIVE AS A PROP.
 *
 * They are generated on the server, from the pack, and handed down. The
 * alternative — importing `VARIETY` here — would ship every rule's prose and
 * every grammar topic's explanation to the browser to build eight questions
 * out of them. The learner's own words go the other way and never leave the
 * browser at all: `recallItems` runs on this side, on what is in storage, and
 * `orderSession` puts the two halves in one order.
 *
 * WHY THE SESSION IS HELD IN STATE RATHER THAN DERIVED.
 *
 * Answering a recall item writes the word back with a new review date, which
 * changes the list the session was built from. Derived with `useMemo`, the
 * session would rebuild underneath the learner the moment they graded
 * something — the remaining questions would reshuffle mid-sitting. It is
 * built once per round, deliberately, and the next round is the next build.
 */
/**
 * Item ids only, and only the recent ones — see `history.ts`. Nothing about
 * how the learner did, which keeps it the same kind of thing as their saved
 * words: theirs, in their browser, and worthless to anybody else.
 */
// Both stores live in `practice-stores.ts`, created once: two modules each
// creating one for the same key get two subscriber lists over one piece of
// storage, and a write through one notifies nobody watching the other.

// One empty list for every sitting without one: a fresh `[]` default would be
// a new dependency each render and rebuild the session under the learner.
const NOTHING: readonly string[] = [];

export function PracticeSession({
  packItems,
  t,
  grammarT,
  situationsT,
  vocabularyT,
  learnT,
  sessionT,
  streakT,
  closeHref,
  about,
  sessionKey,
  locale,
  mode,
  includeSaved = true,
  cover = NOTHING,
}: {
  /**
   * What the pack can ask, generated on the server — already NARROWED to the
   * scope, if there is one. The filtering happens up there because that is
   * where the items and the URL both are, and because a component that took a
   * scope would have to be told what the scope means.
   */
  packItems: readonly PracticeItem[];
  t: Dictionary["practice"];
  /** The grammar section's own words, so a verdict can explain rather than link. */
  grammarT: Dictionary["grammar"];
  situationsT: Dictionary["situations"];
  vocabularyT: Dictionary["vocabulary"];
  learnT: Dictionary["chat"]["learn"];
  sessionT: Dictionary["session"];
  /** For the end of the sitting: the day just earned, and the week. */
  streakT: Dictionary["streak"];
  /** Where closing the screen goes. */
  closeHref: string;
  /** What this sitting is, and its choices (`session/settings.tsx`). */
  about?: React.ReactNode;
  /** Which sitting this is, for picking it up again — see `resume.ts`. */
  sessionKey: string;
  locale: Locale;
  /**
   * Which answering style this sitting is for.
   *
   * IT REACHES HERE BECAUSE OF THE ONE POOL THE SERVER CANNOT FILTER. The
   * page narrows `packItems` by mode before sending them, but a learner's own
   * kept words never go through the server at all — they are turned into
   * items on this side, from storage. Without this, choosing "tapping" would
   * still deal out reveal-and-self-mark cards from the learner's own words,
   * which is precisely the "I asked for no typing and got a text box"
   * complaint in its other form.
   */
  mode: Mode;
  /**
   * Whether the learner's own kept words join this sitting.
   *
   * False for a scoped session. See `scope.ts`: a session opened from one
   * grammar topic that quietly mixed in four unrelated words somebody kept
   * last week is not a session about that topic, it is the general drill
   * wearing the topic's name.
   */
  includeSaved?: boolean;
  /** Words this sitting promised to ask, each at least once. See `orderSession`. */
  cover?: readonly string[];
}) {
  const saved = useSaved();
  const grade = useGrade();

  const [session, setSession] = useState<PracticeItem[] | null>(null);
  const [at, setAt] = useState(0);
  const [outcomes, setOutcomes] = useState<SavedSession["outcomes"]>([]);
  const writeSaved = useStoreWriter(sessionStore);

  /**
   * What this browser has already been asked — STORED, not held in a ref.
   *
   * It was a ref, and that made `session.ts`'s promise of "a different session
   * tomorrow" false: the list died with the page, so every visit re-served the
   * identical eight questions in the identical order. The ordering that
   * delivers variety already existed and was being fed nothing.
   */
  const history = useHistoryView();
  const writeHistory = useStoreWriter(historyStore);

  /**
   * Read once per round rather than subscribed-to while answering.
   *
   * Writing an id mid-session updates the store, which would otherwise rebuild
   * the session under the learner's hands — the same reason the session is
   * state and not a memo.
   */
  const historyAtBuild = useRef(history);

  const writeModel = useStoreWriter(modelStore);
  const writeMemory = useStoreWriter(memoryStore);

  /** `fresh` for "Nochmals"; otherwise a sitting left half way is picked up again. */
  const build = useCallback((fresh: boolean) => {
    historyAtBuild.current = readHistoryView();
    const own = includeSaved ? inCourse(ACTIVE_COURSE, recallItems(saved.words)).filter((item) => inMode(item, mode)) : [];
    const back = fresh ? null : restore(sessionStore.read(), sessionKey, [...packItems, ...own], new Date());
    const next = back ?? {
      session: orderSession({
        // Read at build rather than subscribed to, for the same reason the
        // history is: writing to it mid-session would rebuild the session
        // under the learner's hands, one question at a time.
        model: readModelView(),
        memory: readMemoryView(),
        items: [...packItems, ...own],
        // Empty in a scoped sitting, so the due-words-first rule has nothing
        // to promote. Passing the full list while withholding the items would
        // make `orderSession` reserve places for questions that do not exist.
        saved: includeSaved ? saved.words : [],
        now: new Date(),
        seen: historyAtBuild.current,
        // A card run is longer because a card is faster. See `sessionSize`.
        size: sessionSize(mode),
        cover,
        // A new seed per sitting: tomorrow, and "Nochmals", are not today again.
        random: seeded(Date.now()),
      }),
      at: 0,
      outcomes: [],
    };
    setSession(next.session);
    setAt(next.at);
    setOutcomes(next.outcomes);
  }, [packItems, saved.words, includeSaved, mode, sessionKey, cover]);

  // Once storage has been read, and not before: a session built on an empty
  // word list would leave out every word that was actually due.
  useEffect(() => {
    if (saved.ready && session === null) build(false);
  }, [saved.ready, session, build]);

  // Written after every answer, so closing the screen keeps the place. A
  // finished sitting is cleared: reopening means "again", not the summary.
  useEffect(() => {
    if (!session) return;
    if (at >= session.length) {
      writeSaved.clear();
      return;
    }
    writeSaved.write({ key: sessionKey, ids: session.map((i) => i.id), at, outcomes, savedAt: new Date().toISOString() });
  }, [session, at, outcomes, sessionKey, writeSaved]);

  if (!saved.ready || session === null) {
    // Nothing rather than a flash of the signed-out shape at somebody who has
    // forty words waiting.
    return <SessionFrame t={sessionT} closeHref={closeHref} about={about} />;
  }

  const item = session[at];
  /** Answered earlier in this sitting, and requeued because it was missed. */
  const isRepeat = Boolean(item) && outcomes.some((o) => o.id === item.id);

  function record(id: string, outcome: "right" | "wrong" | "skipped") {
    // Written as it happens rather than at the end, so a session abandoned
    // half way still counts as asked — otherwise leaving after four questions
    // means meeting the same four first thing next time.
    writeHistory.write(remember(historyStore.read() ?? NO_HISTORY, [id]));

    /**
     * And the model hears the FIRST answer only, for the same reason the
     * review schedule does.
     *
     * A question requeued three later because it was missed is being relearned,
     * and getting it right a minute after seeing the answer is not the clean
     * retrieval either mechanism is built on. Counting the second attempt would
     * let a learner talk their weakest topic out of the model by being shown
     * the answer and repeating it back.
     */
    const answered = session?.[at];
    if (answered && !outcomes.some((o) => o.id === id)) {
      writeModel.write(observe(modelStore.read() ?? EMPTY_MODEL, answered, outcome));
      writeMemory.write(scheduleAnswer(memoryStore.read() ?? NO_MEMORY, answered, outcome, new Date()));
      recordPractice();
    }

    setOutcomes((previous) => [...previous, { id, outcome }]);

    /**
     * A missed item comes back before the sitting ends.
     *
     * Revealing the answer and moving on makes the session a test with
     * feedback and never a second chance to produce the thing — and for the
     * multiple-choice kinds, Butler & Roediger (2008) is the sharper problem:
     * choosing a wrong option can leave the learner holding it. Feedback plus
     * one more attempt is strictly more than feedback. `requeue` decides where;
     * this only decides when. A skip is not a miss, and does not come back:
     * the learner said "not now", which is an answer.
     */
    if (outcome === "wrong") {
      setSession((previous) => {
        if (!previous) return previous;
        const missed = previous[at];
        if (!missed) return previous;
        return [
          ...previous.slice(0, at + 1),
          ...requeue({
            remaining: previous.slice(at + 1),
            item: missed,
            // What has been answered BEFORE this one: `outcomes` has not been
            // updated yet in this pass, which is exactly the list `requeue`
            // wants — an item already in it is on its second attempt.
            asked: outcomes.map((o) => o.id),
          }),
        ];
      });
    }

    setAt((previous) => previous + 1);
  }

  /**
   * A recall answer is also a review answer.
   *
   * The word carries its own schedule (`review.ts`), and practising a word
   * without telling the schedule would mean the same word is due again
   * tomorrow however well it went — the spacing effect spent and not banked.
   */
  function recordRecall(id: string, prompt: string, knew: boolean) {
    /**
     * THE SCHEDULE HEARS THE FIRST ANSWER ONLY.
     *
     * A word that came back three questions later because it was missed is
     * being relearned, and getting it right a minute after seeing the answer is
     * not the clean retrieval the spacing schedule is built on. Grading it
     * again would move the word forward a step on the strength of short-term
     * memory, which is precisely the inflation `review.ts` refuses when it
     * sends a missed word back to the start rather than back one step.
     *
     * So the first answer sets the schedule and the second attempt is practice.
     */
    const firstAnswer = !outcomes.some((o) => o.id === id);
    const word = saved.words.find((w) => w.target.trim().toLocaleLowerCase() === prompt.trim().toLocaleLowerCase());
    if (word && firstAnswer) grade(word, knew);
    record(id, knew ? "right" : "wrong");
  }

  // The planned total stays put; a requeued miss is counted beside it.
  const stand = sittingProgress(session.map((i) => i.id), at);
  const progress = item ? fill(t.progress, { n: String(stand.n), total: String(stand.total) }) : undefined;
  const repeats = stand.repeats > 0 ? plural(t.repeats, stand.repeats, locale) : undefined;

  return (
    <SessionFrame
      t={sessionT}
      closeHref={closeHref}
      about={about}
      progress={item ? { n: stand.n, done: stand.done, total: stand.total, label: [progress, repeats].filter(Boolean).join(", "), note: repeats } : undefined}
      scrollKey={item ? `${at}:${item.id}` : "done"}
    >
      {!item ? (
        <Done t={t} sessionT={sessionT} streakT={streakT} outcomes={outcomes} session={session} locale={locale} closeHref={closeHref} onRestart={() => build(true)} />
      ) : (
        <>
          {/* Said, not hidden. A question the learner already answered arriving
              again with no explanation reads as a bug; saying it is the second
              attempt is also the honest reason the total just went up by one. */}
          {isRepeat && <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.secondTry}</p>}

          {/* Keyed on the item so every answer starts a genuinely new card:
              without it, React keeps the previous question's revealed state and
              the next one arrives already answered. */}
          <Momentum.Provider value={runOf(outcomes)}>
          <QuestionCard
            key={item.id}
            item={item}
            t={t}
            grammarT={grammarT} situationsT={situationsT} vocabularyT={vocabularyT} learnT={learnT}
            locale={locale}
            reveal="now"
            onAnswer={record}
            onRecall={recordRecall}
          />
          </Momentum.Provider>
        </>
      )}
    </SessionFrame>
  );
}

function Done({
  t,
  sessionT,
  streakT,
  outcomes,
  session,
  locale,
  closeHref,
  onRestart,
}: {
  t: Dictionary["practice"];
  sessionT: Dictionary["session"];
  streakT: Dictionary["streak"];
  outcomes: SavedSession["outcomes"];
  /** The items just asked, so the misses can be named rather than counted. */
  session: readonly PracticeItem[];
  locale: Locale;
  closeHref: string;
  onRestart: () => void;
}) {
  const summary = summarise(outcomes);
  const memory = useMemoryView();
  const [now] = useState(() => new Date());
  /** What comes back tomorrow: the schedule said out loud, as a fact about their own questions. */
  const tomorrow = comingBack(memory, now, 1);

  /**
   * WHICH ones to come back to, not just how many.
   *
   * "2 kommen nochmals" is true and almost useless: the learner has just been
   * told a number about eight things they can no longer see. Naming them costs
   * two lines and turns the end of a session into somewhere to look, with each
   * one still carrying the link to where its answer is explained.
   *
   * This is not a score creeping back in. A score ranks the person; this is a
   * list of the specific things that went wrong, which is the opposite —
   * §8 objects to measuring consumption and dressing it as learning, not to
   * telling somebody what they missed.
   *
   * Once each: a question missed on both attempts left two `wrong` outcomes
   * and was listed twice — the same count bug `summarise` had, in the list.
   */
  const missed = [...new Set(outcomes.filter((o) => o.outcome === "wrong").map((o) => o.id))]
    .map((id) => session.find((item) => item.id === id))
    .filter((item): item is PracticeItem => Boolean(item));

  return (
    <div className="mt-3 rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
      <p className="font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">{t.doneTitle}</p>
      <div className="mt-4">
        <SittingCelebration t={streakT} locale={locale} />
      </div>

      <ul className="mt-4 flex flex-col gap-1 text-base text-fg-secondary">
        <li>
          <span className="font-heading text-lg font-semibold text-fg-primary">{summary.asked}</span> {plural(t.doneAsked, summary.asked, locale)}
        </li>
        <li>
          <span className="font-heading text-lg font-semibold text-fg-primary">{summary.right}</span> {t.doneRight}
        </li>
        {summary.again > 0 && (
          <li>
            <span className="font-heading text-lg font-semibold text-fg-primary">{summary.again}</span> {plural(t.doneAgain, summary.again, locale)}
          </li>
        )}
      </ul>

      {tomorrow > 0 && (
        <p className="mt-4 max-w-measure text-sm leading-relaxed text-fg-secondary">{plural(t.dueTomorrow, tomorrow, locale)}</p>
      )}

      {missed.length > 0 && (
        <div className="mt-5 border-t border-border-subtle pt-4">
          <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.againTitle}</p>
          <ul className="mt-2 flex flex-col gap-2">
            {missed.map((item) => (
              <li key={item.id} className="flex flex-wrap items-baseline gap-x-3">
                <span lang={DISPLAY.tag} className="font-heading text-base font-semibold text-dialect">
                  {recapOf(item).dialect}
                </span>
                {recapOf(item).german && (
                  <span lang="de" className="text-base text-fg-secondary">
                    <Meaning text={recapOf(item).german!} />
                  </span>
                )}
                <Trace item={item} t={t} locale={locale} compact />
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-5 max-w-measure text-sm leading-relaxed text-fg-muted">{t.savedHint}</p>

      <Actions>
        <button type="button" onClick={onRestart} className={PRIMARY}>
          {t.restart}
        </button>
        <CloseLink href={closeHref} className={`${SECONDARY} inline-flex items-center justify-center`}>
          {sessionT.finish}
        </CloseLink>
      </Actions>
    </div>
  );
}





/** Answers right in a row at the end of the sitting so far: what "3 in Folge" counts. */
function runOf(outcomes: readonly { outcome: string }[]): number {
  let n = 0;
  for (let i = outcomes.length - 1; i >= 0 && outcomes[i].outcome === "right"; i--) n++;
  return n;
}
