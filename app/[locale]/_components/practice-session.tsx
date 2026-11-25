"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { useStoreWriter } from "@/lib/browser/store";
import { inCourse, recallItems } from "@/lib/domain/practice/generate";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { inMode, sessionSize, type Mode } from "@/lib/domain/practice/mode";
import { QuestionCard } from "./exercises/question-card";
import Link from "next/link";
import { CloseLink } from "./session/links";
import { Actions, PRIMARY, SECONDARY } from "./exercises/actions";
import { Summary } from "./session/summary";
import { SessionFrame } from "./session/frame";
import { NO_HISTORY, remember } from "@/lib/domain/practice/history";
import { restore, type SavedSession, type SittingPlan } from "@/lib/domain/practice/resume";
import { difficultyStore, historyStore, memoryStore, modelStore, sessionStore } from "./practice-stores";
import { planSession, requeue, sittingProgress, swapFresh } from "@/lib/domain/practice/session";
import { EMPTY_MODEL, observe } from "@/lib/domain/practice/model";
import { NO_MEMORY, scheduleAnswer } from "@/lib/domain/practice/memory";
import {
  DEFAULT_DIFFICULTY,
  nudgeOf,
  stepDifficulty,
  targetLevel,
  type Difficulty,
} from "@/lib/domain/practice/difficulty";
import { focusScope } from "@/lib/domain/practice/focus";
import type { Catalog } from "@/lib/domain/practice/round";
import type { Scope } from "@/lib/domain/practice/scope";
import { sittingKey } from "@/lib/domain/practice/sitting";
import { focusStore } from "./focus-store";
import { plural } from "@/lib/i18n/plural";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { useSaved } from "./use-saved";
import { useGrade } from "./use-review";
import { recordPractice } from "./streak-store";
import { readHistoryView, readMemoryView, readModelView } from "./sync-stores";
import { Momentum } from "./exercises/chrome";
import { seeded } from "@/lib/domain/practice/random";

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
const NO_ITEMS: readonly PracticeItem[] = [];

/** What the line under the question says after the level moved, and how to take it back. */
type LevelNotice = { text: string; undo: Difficulty };

export function PracticeSession(props: Omit<Parameters<typeof Sitting>[0], "saved">) {
  const saved = useSaved();
  // Once storage has been read, and not before: a sitting planned on an empty
  // word list would leave out every word that was actually due. Until then,
  // nothing rather than a flash of the signed-out shape at somebody who has
  // forty words waiting. `Sitting` mounts on the read and plans as it mounts.
  if (!saved.ready) return <SessionFrame t={props.sessionT} closeHref={props.closeHref} about={props.about} />;
  return <Sitting {...props} saved={saved} />;
}

function Sitting({
  saved,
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
  scope,
  beyondItems = NO_ITEMS,
  catalog,
  levels,
  scopeLabel,
  widenHref,
}: {
  /** The learner's kept words, already read from storage. */
  saved: ReturnType<typeof useSaved>;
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
  /** Words this sitting promised to ask, each at least once. See `planSession`. */
  cover?: readonly string[];
  /** What the sitting is about — compared with the learner's own situations, below. */
  scope: Scope;
  /**
   * The questions NEXT to the scope (`adjacentPool`), already narrowed to the
   * mode. Used only when this sitting IS the learner's chosen situations: a
   * sitting opened from one scene's page promised that scene.
   */
  beyondItems?: readonly PracticeItem[];
  /** What the course holds, for "how far through" at the end. */
  catalog: Catalog;
  /** The three level names. */
  levels: Dictionary["progressBy"]["levels"];
  /** The scope's name and the way to everything — absent when the sitting is everything. */
  scopeLabel?: string;
  widenHref?: string;
}) {
  const grade = useGrade();
  const writeSaved = useStoreWriter(sessionStore);

  const writeHistory = useStoreWriter(historyStore);

  const writeModel = useStoreWriter(modelStore);
  const writeMemory = useStoreWriter(memoryStore);

  /**
   * Plan a sitting from what this browser holds NOW. Read at the call rather
   * than subscribed to, for the same reason the history is: writing to a
   * store mid-session would rebuild the session under the learner's hands.
   */
  const planNow = (options: { size: number; rest?: "skip" | "fill"; without?: readonly string[]; newOnly?: boolean; difficulty: Difficulty }) => {
      const own = includeSaved ? inCourse(ACTIVE_COURSE, recallItems(saved.words)).filter((item) => inMode(item, mode)) : [];
      // The neighbours join only the sitting on the learner's own situations.
      const mine = sittingKey({ scope, mode }) === sittingKey({ scope: focusScope(focusStore.read()), mode });
      return {
        own,
        plan: planSession({
          model: readModelView(),
          memory: readMemoryView(),
          items: [...packItems, ...own],
          beyond: mine && scope.kind !== "all" ? beyondItems : [],
          // Empty in a scoped sitting, so the due-words-first rule has nothing
          // to promote. Passing the full list while withholding the items would
          // make the plan reserve places for questions that do not exist.
          saved: includeSaved ? saved.words : [],
          now: new Date(),
          seen: readHistoryView(),
          cover: options.newOnly ? [] : cover,
          // A new seed per sitting: tomorrow, and the next round, are not today again.
          random: seeded(Date.now()),
          ...options,
        }),
      };
  };

  /** `fresh` for the next round; otherwise a sitting left half way is picked up again. */
  const start = (fresh: boolean, rest: "skip" | "fill" = "skip") => {
    const setting = difficultyStore.read() ?? DEFAULT_DIFFICULTY;
    // A card run is longer because a card is faster. See `sessionSize`.
    const planned = planNow({ size: sessionSize(mode), rest, difficulty: setting });
    const back = fresh ? null : restore(sessionStore.read(), sessionKey, [...packItems, ...beyondItems, ...planned.own], new Date());
    return {
      session: back?.session ?? planned.plan.items,
      at: back?.at ?? 0,
      outcomes: back?.outcomes ?? [],
      // Why each question is here: which were new, and what the scope has left (`Plan`).
      plan: back?.plan ?? { fresh: planned.plan.fresh, beyond: planned.plan.beyond, left: planned.plan.left },
      // A sitting picked up again does not know its reviews; the line is for a new one.
      dueSeats: back ? 0 : planned.plan.due.length,
      difficulty: setting,
    };
  };

  /**
   * HELD IN STATE, PLANNED ONCE PER ROUND. Answering writes the stores the
   * plan was made from; derived, the sitting would reshuffle under the
   * learner the moment they answered something.
   */
  const [first] = useState(() => start(false));
  const [session, setSession] = useState<PracticeItem[]>(first.session);
  const [at, setAt] = useState(first.at);
  const [outcomes, setOutcomes] = useState<SavedSession["outcomes"]>(first.outcomes);
  const [plan, setPlan] = useState<SittingPlan>(first.plan);
  const [dueSeats, setDueSeats] = useState(first.dueSeats);
  const [difficulty, setDifficulty] = useState<Difficulty>(first.difficulty);
  const [notice, setNotice] = useState<LevelNotice | null>(null);
  /** Where the run that `nudgeOf` reads starts: after the last change of level. */
  const nudgeFrom = useRef(firstCount(first.outcomes));
  /** Once the learner has taken a change back, the sitting stops suggesting. */
  const autoOff = useRef(false);

  /** The next round, from a button. */
  function build(rest: "skip" | "fill" = "skip") {
    const next = start(true, rest);
    nudgeFrom.current = 0;
    autoOff.current = false;
    setSession(next.session);
    setAt(next.at);
    setOutcomes(next.outcomes);
    setPlan(next.plan);
    setDueSeats(next.dueSeats);
    setDifficulty(next.difficulty);
    setNotice(null);
  }

  /**
   * Move the level, now: the setting is stored, and the NEW questions still
   * ahead are swapped for ones at the new level (`swapFresh`). Reviews and
   * second attempts stay — they are not here because of a level.
   */
  function changeLevel(next: Difficulty, notice: LevelNotice | null, answered = firstCount(outcomes)) {
    difficultyStore.write(next);
    setDifficulty(next);
    setNotice(notice);
    // The next run is counted from here: one streak is not two suggestions.
    nudgeFrom.current = answered;
    const isNew = new Set([...plan.fresh, ...plan.beyond]);
    const reached = new Set(session.slice(0, at + 1).map((i) => i.id));
    const ahead = session.slice(at + 1).filter((i) => isNew.has(i.id) && !reached.has(i.id));
    if (ahead.length === 0) return;
    const swap = planNow({ size: ahead.length, without: session.map((i) => i.id), newOnly: true, difficulty: next }).plan;
    const gone = new Set(ahead.slice(0, swap.items.length).map((i) => i.id));
    setSession(swapFresh({ queue: session, at, fresh: [...isNew], replacements: swap.items }));
    setPlan({
      fresh: [...plan.fresh.filter((id) => !gone.has(id)), ...swap.fresh],
      beyond: [...plan.beyond.filter((id) => !gone.has(id)), ...swap.beyond],
      left: plan.left,
    });
  }

  /** One step easier or harder, if this learner has such a step. */
  function stepLevel(by: -1 | 1, auto: boolean, run = 0, answered?: number) {
    const model = readModelView();
    const next = stepDifficulty(difficulty, by);
    const level = targetLevel(model, next);
    if (level === targetLevel(model, difficulty)) return;
    const f = t.fresh;
    const name = levels[String(level) as keyof typeof levels];
    const text = auto
      ? fill(by > 0 ? f.autoHarder : f.autoEasier, { n: String(run), level: name })
      : fill(by > 0 ? f.nowHarder : f.nowEasier, { level: name });
    changeLevel(next, { text, undo: difficulty }, answered);
  }

  // Written after every answer, so closing the screen keeps the place. A
  // finished sitting is cleared: reopening means "again", not the summary.
  useEffect(() => {
    if (at >= session.length) {
      writeSaved.clear();
      return;
    }
    writeSaved.write({ key: sessionKey, ids: session.map((i) => i.id), at, outcomes, savedAt: new Date().toISOString(), plan });
  }, [session, at, outcomes, sessionKey, writeSaved, plan]);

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
    const answered = session[at];
    if (answered && !outcomes.some((o) => o.id === id)) {
      writeModel.write(observe(modelStore.read() ?? EMPTY_MODEL, answered, outcome));
      writeMemory.write(scheduleAnswer(memoryStore.read() ?? NO_MEMORY, answered, outcome, new Date()));
      recordPractice();
    }

    setOutcomes((previous) => [...previous, { id, outcome }]);

    /**
     * And the level listens to the same first answers: a run of right ones
     * suggests a step up, repeated misses a step down (`nudgeOf`). Applied to
     * the questions still ahead, said in a line under the next question, and
     * one tap takes it back.
     */
    if (answered && !outcomes.some((o) => o.id === id) && !autoOff.current) {
      const all = [...outcomes, { id, outcome }].filter((o, i, list) => list.findIndex((other) => other.id === o.id) === i);
      const run = all.slice(nudgeFrom.current);
      const nudge = nudgeOf(run.map((o) => o.outcome));
      if (nudge !== 0) stepLevel(nudge, true, run.filter((o) => o.outcome === "right").length, all.length);
    }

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

  /** Whether this learner has a step in that direction at all (nothing is easier than level 1). */
  const canStep = (by: -1 | 1) => {
    const model = readModelView();
    return targetLevel(model, stepDifficulty(difficulty, by)) !== targetLevel(model, difficulty);
  };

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
      {!item && session.length === 0 ? (
        <UsedUp
          t={t}
          sessionT={sessionT}
          scopeLabel={scopeLabel}
          widenHref={widenHref}
          closeHref={closeHref}
          onAgain={() => build("fill")}
        />
      ) : !item ? (
        <Summary
          t={t}
          sessionT={sessionT}
          streakT={streakT}
          levels={levels}
          outcomes={outcomes}
          session={session}
          plan={plan}
          size={sessionSize(mode)}
          catalog={catalog}
          scopeLabel={scopeLabel}
          widenHref={widenHref}
          locale={locale}
          closeHref={closeHref}
          onRestart={() => build()}
          onDifficulty={setDifficulty}
        />
      ) : (
        <>
          {/* What this sitting is, in one line, before its first answer:
              how much is new, how much is coming back, and from where. */}
          {outcomes.length === 0 && plan.fresh.length + plan.beyond.length + dueSeats > 0 && (
            <p className="mb-0 text-sm text-fg-secondary">
              {[
                plan.fresh.length > 0 && fill(t.fresh.aboutNew, { n: String(plan.fresh.length) }),
                dueSeats > 0 && fill(t.fresh.aboutDue, { n: String(dueSeats) }),
                plan.beyond.length > 0 && fill(t.fresh.aboutBeyond, { n: String(plan.beyond.length) }),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}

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

          <LevelRow
            t={t.fresh}
            notice={notice}
            canEasier={canStep(-1)}
            canHarder={canStep(1)}
            onStep={(by) => stepLevel(by, false)}
            onUndo={() => {
              if (!notice) return;
              autoOff.current = true;
              changeLevel(notice.undo, null);
            }}
          />
        </>
      )}
    </SessionFrame>
  );
}

/**
 * Under every question: «Too easy? · Too hard?» — one tap, applied to the
 * questions still ahead — and, after the level moved (by that tap or by the
 * sitting itself), a line saying so with the way back.
 */
function LevelRow({
  t,
  notice,
  canEasier,
  canHarder,
  onStep,
  onUndo,
}: {
  t: Dictionary["practice"]["fresh"];
  notice: LevelNotice | null;
  canEasier: boolean;
  canHarder: boolean;
  onStep: (by: -1 | 1) => void;
  onUndo: () => void;
}) {
  const QUIET_LINK = "inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary";
  if (notice) {
    return (
      <p role="status" className="mb-0 mt-3 flex flex-wrap items-center gap-x-4 text-sm text-fg-secondary">
        <span className="min-w-0">{notice.text}</span>
        <button type="button" onClick={onUndo} className={QUIET_LINK}>
          {t.undo}
        </button>
      </p>
    );
  }
  if (!canEasier && !canHarder) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-6">
      {canEasier && (
        <button type="button" onClick={() => onStep(-1)} className={QUIET_LINK}>
          {t.tooHard}
        </button>
      )}
      {canHarder && (
        <button type="button" onClick={() => onStep(1)} className={QUIET_LINK}>
          {t.tooEasy}
        </button>
      )}
    </div>
  );
}

/**
 * Nothing due and nothing new: the scope is used up for now. Said, with the
 * way on — instead of dealing the same questions again as if they were a
 * sitting. "Again anyway" is there for the learner who wants exactly that.
 */
function UsedUp({
  t,
  sessionT,
  scopeLabel,
  widenHref,
  closeHref,
  onAgain,
}: {
  t: Dictionary["practice"];
  sessionT: Dictionary["session"];
  scopeLabel?: string;
  widenHref?: string;
  closeHref: string;
  onAgain: () => void;
}) {
  const f = t.fresh;
  return (
    <div className="mt-3 rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
      <p className="mb-0 max-w-measure font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
        {scopeLabel ? fill(f.allSeen, { what: scopeLabel }) : f.allSeenPlain}
      </p>
      <Actions>
        {widenHref ? (
          <Link href={widenHref} replace className={`${PRIMARY} inline-flex items-center justify-center`}>
            {f.widen}
          </Link>
        ) : (
          <CloseLink href={closeHref} className={`${PRIMARY} inline-flex items-center justify-center`}>
            {sessionT.finish}
          </CloseLink>
        )}
        <button type="button" onClick={onAgain} className={SECONDARY}>
          {f.againAnyway}
        </button>
      </Actions>
    </div>
  );
}

/** How many questions have had their first answer: where the next run starts. */
function firstCount(outcomes: readonly { id: string }[]): number {
  return new Set(outcomes.map((o) => o.id)).size;
}

/** Answers right in a row at the end of the sitting so far: what "3 in Folge" counts. */
function runOf(outcomes: readonly { outcome: string }[]): number {
  let n = 0;
  for (let i = outcomes.length - 1; i >= 0 && outcomes[i].outcome === "right"; i--) n++;
  return n;
}
