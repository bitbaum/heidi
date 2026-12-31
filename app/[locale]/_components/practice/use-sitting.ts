import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { DEFAULT_DIFFICULTY, stepDifficulty, targetLevel, type Difficulty } from "@/lib/domain/practice/difficulty";
import { focusScope, freeToChoose } from "@/lib/domain/practice/focus";
import { learnerOf, leanOf, leanScore, type Lean, type LeanTable } from "@/lib/domain/practice/lean";
import { inCourse, recallItems } from "@/lib/domain/practice/generate";
import { inMode, sessionSize, type Mode } from "@/lib/domain/practice/mode";
import { seeded } from "@/lib/domain/practice/random";
import { restore, restoreMiss, type FreshReason, type Outcome, type SavedSession, type SittingPlan } from "@/lib/domain/practice/resume";
import type { Scope } from "@/lib/domain/practice/scope";
import { subjectOf, planSession, restingRule } from "@/lib/domain/practice/session";
import { sittingKey } from "@/lib/domain/practice/sitting";
import { answeredBefore, firstCount, nudgeAfter, swapLevel, swappableAhead, withMissed } from "@/lib/domain/practice/sitting-run";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { focusStore } from "@/lib/browser/focus-store";
import { difficultyStore, sessionStore } from "@/lib/browser/practice-stores";
import { seatedWith } from "@/lib/domain/practice/ladder";
import type { AnswerMode } from "@/lib/domain/practice/stats";
import { commitAnswer } from "@/lib/browser/record-answer";
import { readHistoryView, readMemoryView, readModelView, readStatsView } from "../sync/sync-stores";
import { knownToday } from "@/lib/domain/practice/today";
import type { Order } from "@/lib/domain/practice/order";
import type { Goal } from "@/lib/domain/practice/sitting";
import { harderAhead, nailNext, pickNail } from "@/lib/domain/practice/nail";
import { count } from "@/lib/browser/count";
import { funnelStep } from "@/lib/browser/funnel";
import { useGrade } from "../vocabulary/use-review";
import type { useSaved } from "../vocabulary/use-saved";
import { tailorToKnown } from "@/lib/domain/practice/known";
import { rudeIn, withoutRude, type Rude } from "@/lib/domain/practice/register";
import { needOf } from "@/lib/domain/practice/needs";
import type { DisplayScene } from "@/lib/situations/display";
import type { DisplayVariety } from "@/lib/variety/display";
import { useCourse } from "../course/course-provider";
import { useDisplay, useScenes } from "../course/use-display";
import { startLevelOf } from "@/lib/domain/profile/profile";
import { profileStore } from "../profile/profile-store";
import { whyOfPlan, type RoundFrom, type RoundWhy } from "@/lib/domain/practice/why";

/**
 * What the course marks rude (asked only of a learner who opted in), and the
 * words the sibling language itself misleads on. Once per course: the
 * projections are one object per course (`displayFor`), so this is too.
 */
const MARKED = new WeakMap<DisplayVariety, { rude: Rude; traps: ReadonlySet<string> }>();

function markedIn(display: DisplayVariety, scenes: readonly DisplayScene[]): { rude: Rude; traps: ReadonlySet<string> } {
  let marked = MARKED.get(display);
  if (!marked) {
    marked = { rude: rudeIn(display.vocabulary, scenes), traps: new Set(display.vocabulary.filter((w) => w.mistakenFor).map((w) => w.target)) };
    MARKED.set(display, marked);
  }
  return marked;
}

/** What the line under the question says after the level moved, and how to take it back. */
export type LevelNotice = { text: string; undo: Difficulty };

export type SittingInput = {
  /** The learner's kept words, already read from storage. */
  saved: ReturnType<typeof useSaved>;
  packItems: readonly PracticeItem[];
  beyondItems: readonly PracticeItem[];
  /** Each word's other questions, for the ladder to swap in (`ladder.ts`). */
  ladderItems?: readonly PracticeItem[];
  sessionKey: string;
  mode: Mode;
  includeSaved: boolean;
  cover: readonly string[];
  scope: Scope;
  /** A round (default) or «Nail it»: the scope until every question is known (`nail.ts`). */
  goal?: Goal;
  /** Shuffled (default) or hardest first (`order.ts`). */
  order?: Order;
  /** The level notices' words, and the three level names they mention. */
  t: Dictionary["practice"]["fresh"];
  levels: Dictionary["progressBy"]["levels"];
  /** The scope's name, for «why this round» (`why.ts`). Absent when the sitting is everything. */
  scopeName?: string;
  /** The course's answers to the lean's lists (`course/lean.ts`). Absent: no lean. */
  leanTable?: LeanTable;
};

/**
 * A practice sitting's state and what an answer does to it.
 *
 * WHY THE SESSION IS HELD IN STATE RATHER THAN DERIVED. Answering writes the
 * stores the plan was made from (a recall answer writes the word back with a
 * new review date). Derived with `useMemo`, the sitting would rebuild
 * underneath the learner the moment they answered something: the remaining
 * questions would reshuffle mid-sitting. It is planned once per round,
 * deliberately, and the next round is the next plan.
 *
 * The rules are not here: what an answer is written into is `record.ts`, what
 * it does to the queue and the level is `sitting-run.ts`, and which questions
 * a sitting holds is `session.ts`. This holds the state and calls them.
 */
export function useSitting({ saved, packItems, beyondItems, ladderItems = [], sessionKey, mode, includeSaved, cover, scope, goal = "round", order = "shuffled", t, levels, scopeName, leanTable }: SittingInput) {
  const nail = goal !== "round";
  // The grammar page's drill: a fresh sample each run, each question once (`nail.ts`).
  const mix = goal === "mix";
  const grade = useGrade();
  const course = useCourse();
  const display = useDisplay();
  const scenes = useScenes();

  /**
   * Plan a sitting from what this browser holds NOW. Read at the call rather
   * than subscribed to, for the same reason the history is: writing to a
   * store mid-session would rebuild the session under the learner's hands.
   */
  /** Where the learner said they start; read at the call like the stores beside it. */
  const startNow = () => startLevelOf(profileStore.read());
  /**
   * The pool as THIS learner meets it: a word they have from another language
   * they said they know is level 1 for them (`tailorToKnown`). Read at the
   * call, like every other store here; the same arrays when nothing is known.
   */
  const pools = () => {
    const record = profileStore.read();
    const known = record?.known ?? [];
    // Rude words are asked only of a learner who switched them on (`register.ts`).
    const { rude, traps } = markedIn(display, scenes);
    const mine = (items: readonly PracticeItem[]) => tailorToKnown(withoutRude(items, rude, record?.rude === true), display.kin, known, traps);
    return { pack: mine(packItems), beyond: mine(beyondItems) };
  };

  const planNow = (options: { size: number; rest?: "skip" | "fill"; without?: readonly string[]; newOnly?: boolean; difficulty: Difficulty }) => {
    const own = includeSaved ? inCourse(course, recallItems(saved.words)).filter((item) => inMode(item, mode)) : [];
    // The neighbours join only the sitting on the learner's own situations.
    const mine = sittingKey({ scope, mode }) === sittingKey({ scope: focusScope(focusStore.read()), mode });
    const pool = pools();
    const from: RoundFrom = scope.kind === "all" ? { kind: "all" } : mine ? { kind: "focus" } : { kind: "scope", name: scopeName ?? "" };
    // Only a round free to choose leans toward what the learner said about themselves (`lean.ts`).
    const lean: Lean | null = leanTable && freeToChoose(scope, focusStore.read()) ? leanOf(leanTable, learnerOf(profileStore.read()), new Date()) : null;
    return {
      own,
      from,
      lean,
      plan: planSession({
        model: readModelView(),
        memory: readMemoryView(),
        items: [...pool.pack, ...own],
        beyond: mine && scope.kind !== "all" ? pool.beyond : [],
        // On the learner's own situations, every reason they gave gets its turn (`needs.ts`).
        ...(mine ? { needOf: needOf(profileStore.read()?.reasons ?? [], scenes) } : {}),
        ...(lean ? { lean: leanScore(lean) } : {}),
        // Empty in a scoped sitting, so the due-words-first rule has nothing
        // to promote. Passing the full list while withholding the items would
        // make the plan reserve places for questions that do not exist.
        saved: includeSaved ? saved.words : [],
        now: new Date(),
        seen: readHistoryView(),
        cover: options.newOnly ? [] : cover,
        // A new seed per sitting: tomorrow, and the next round, are not today again.
        random: seeded(Date.now()),
        // Right today on any screen, and not wrong today: not new again today (`today.ts`).
        knownToday: knownToday(readStatsView(), new Date()),
        order,
        start: startNow(),
        ...options,
      }),
    };
  };

  /** `fresh` for the next round; otherwise a sitting left half way is picked up again. */
  const start = (fresh: boolean, rest: "skip" | "fill" = "skip") => {
    const setting = difficultyStore.read() ?? DEFAULT_DIFFICULTY;
    if (nail) return startNail(fresh, setting);
    // A card run is longer because a card is faster. See `sessionSize`.
    // Scaled by the learner's own length preference (L07, `preferences.ts`).
    const planned = planNow({ size: sessionSize(mode, profileStore.read()?.sessionLength), rest, difficulty: setting });
    const all = [...pools().pack, ...pools().beyond, ...ladderItems, ...planned.own];
    const back = fresh ? null : restore(sessionStore.read(), sessionKey, all, new Date());
    // A sitting left half way that could not be picked up says why (L05).
    const freshWhy: FreshReason | null = fresh || back ? null : restoreMiss(sessionStore.read(), sessionKey, all, new Date());
    return {
      freshWhy,
      // Each word is asked the way its rung wants (`ladder.ts`): its card, choose the Zurich word, tiles, type.
      // A card run stays cards: the learner asked for them (`sessionSize`).
      // …but never in a form that rests (answered and not due, shown lately, right today):
      // the swap used to bring yesterday's question back (`restingRule`).
      session:
        back?.session ??
        seatedWith(
          planned.plan.items,
          mode === "card",
          readStatsView(),
          pool(),
          new Date(),
          restingRule({
            memory: readMemoryView(),
            seen: readHistoryView(),
            knownToday: knownToday(readStatsView(), new Date()),
            now: new Date(),
            size: Math.max(planned.plan.items.length, 1),
            pool: [...pool().values()],
          }),
        ),
      at: back?.at ?? 0,
      outcomes: back?.outcomes ?? [],
      // Why each question is here: which were new, and what the scope has left (`Plan`).
      plan: back?.plan ?? { fresh: planned.plan.fresh, beyond: planned.plan.beyond, left: planned.plan.left },
      // A sitting picked up again does not know its reviews; the line is for a new one.
      dueSeats: back ? 0 : planned.plan.due.length,
      // «Why this round», from the plan that seated it (`why.ts`); none for a sitting picked up again.
      why: back ? null : roundWhy(planned.plan, planned.from, planned.lean),
      difficulty: setting,
    };
  };

  /**
   * «Nail it»: the scope's subjects not known yet, hardest first, at most
   * `NAIL_MAX` (`pickNail`); picked up again where it was left.
   */
  function startNail(fresh: boolean, setting: Difficulty) {
    const back = fresh ? null : restore(sessionStore.read(), sessionKey, [...packItems, ...ladderItems], new Date());
    if (back?.plan.nail) {
      return { session: back.session, at: back.at, outcomes: back.outcomes, plan: back.plan, dueSeats: 0, difficulty: setting, freshWhy: null, why: null };
    }
    const freshWhy: FreshReason | null = fresh ? null : restoreMiss(sessionStore.read(), sessionKey, [...packItems, ...ladderItems], new Date());
    const picked = pickNail({ items: packItems, stats: readStatsView(), memory: readMemoryView(), now: new Date(), random: seeded(Date.now()), mix });
    return {
      session: picked.targets,
      at: 0,
      outcomes: [] as SavedSession["outcomes"],
      plan: { fresh: [], beyond: [], left: 0, nail: picked.targets.map((item) => item.id), unknown: picked.unknown, ...(mix ? { once: true } : {}) },
      dueSeats: 0,
      difficulty: setting,
      freshWhy,
      // «Nail it» says its own rule instead (`nail.ts`).
      why: null as RoundWhy | null,
    };
  }

  /**
   * One sentence on what the round holds and why, from the plan's own lists:
   * the items before the ladder swapped forms (`seatedWith`), which keeps
   * every subject, so every count is the same.
   */
  function roundWhy(plan: { items: readonly PracticeItem[]; due: readonly string[]; fresh: readonly string[]; beyond: readonly string[] }, from: RoundFrom, lean: Lean | null): RoundWhy | null {
    if (plan.items.length === 0) return null;
    return whyOfPlan({ items: plan.items, due: plan.due, fresh: [...plan.fresh, ...plan.beyond], stats: readStatsView(), lean, from });
  }

  /** Every question this sitting could seat, by id: what the ladder swaps from. */
  const pool = () => new Map([...packItems, ...beyondItems, ...ladderItems].map((item) => [item.id, item]));

  const [first] = useState(() => start(false));
  const [session, setSession] = useState<PracticeItem[]>(first.session);
  const [at, setAt] = useState(first.at);
  const [outcomes, setOutcomes] = useState<SavedSession["outcomes"]>(first.outcomes);
  const [plan, setPlan] = useState<SittingPlan>(first.plan);
  const [dueSeats, setDueSeats] = useState(first.dueSeats);
  const [difficulty, setDifficulty] = useState<Difficulty>(first.difficulty);
  const [notice, setNotice] = useState<LevelNotice | null>(null);
  /** Why the sitting left half way was not picked up (L05); gone with the next round. */
  const [freshWhy, setFreshWhy] = useState<FreshReason | null>(first.freshWhy);
  /** What this round holds and why (`why.ts`); gone with a sitting picked up again. */
  const [why, setWhy] = useState<RoundWhy | null>(first.why);
  /** Where the run that `nudgeAfter` reads starts: after the last change of level. */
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
    setFreshWhy(null);
    setWhy(next.why);
  }

  /**
   * Move the level, now: the setting is stored, and the NEW questions still
   * ahead are swapped for ones at the new level (`swapLevel`).
   */
  function changeLevel(next: Difficulty, said: LevelNotice | null, answered = firstCount(outcomes)) {
    difficultyStore.write(next);
    setDifficulty(next);
    setNotice(said);
    // The next run is counted from here: one streak is not two suggestions.
    nudgeFrom.current = answered;
    const ahead = swappableAhead(session, at, plan);
    if (ahead.length === 0) return;
    const swap = planNow({ size: ahead.length, without: session.map((i) => i.id), newOnly: true, difficulty: next }).plan;
    const swapped = swapLevel(session, at, plan, swap);
    setSession(swapped.session);
    setPlan(swapped.plan);
  }

  /** One step easier or harder, if this learner has such a step. */
  function stepLevel(by: -1 | 1, auto = false, run = 0, answered?: number) {
    const model = readModelView();
    const next = stepDifficulty(difficulty, by);
    const level = targetLevel(model, next, startNow());
    if (level === targetLevel(model, difficulty, startNow())) return;
    const name = levels[String(level) as keyof typeof levels];
    const text = auto
      ? fill(by > 0 ? t.autoHarder : t.autoEasier, { n: String(run), level: name })
      : fill(by > 0 ? t.nowHarder : t.nowEasier, { level: name });
    changeLevel(next, { text, undo: difficulty }, answered);
  }

  /**
   * «Too easy?» in a fresh mix (`harderAhead`): the questions still ahead are
   * asked in their written form. Whether there is anything to change, and the
   * change itself, with the way back kept beside the line that says it.
   */
  const harderMix = () => harderAhead({ queue: session, at, targets: plan.nail ?? [], outcomes, items: packItems });
  /**
   * Set by the step: the seat from which questions are asked written, and what the step replaced (by the new
   * question's id) so one tap takes it back. Kept for this sitting only; a reload asks by the record again.
   */
  const [written, setWritten] = useState<{ from: number; back: Map<string, PracticeItem> } | null>(null);
  const canHarderMix = mix && plan.once === true && written === null && harderMix().writable > 0;
  function stepMixHarder() {
    const next = harderMix();
    if (next.writable === 0) return;
    setWritten({ from: at + 1, back: new Map(next.queue.flatMap((item, i) => (item.id !== session[i]!.id ? [[item.id, session[i]!] as const] : []))) });
    setSession(next.queue);
    setPlan({ ...plan, nail: next.targets });
    setNotice({ text: t.nowWritten, undo: difficulty });
  }
  function undoMixHarder() {
    if (!written) return;
    // Only what is still ahead goes back: a question answered since then stays answered.
    const answered = new Set(outcomes.map((o) => o.id));
    const back = (id: string) => (answered.has(id) ? undefined : written.back.get(id));
    setSession(session.map((item, i) => (i > at ? (back(item.id) ?? item) : item)));
    setPlan({ ...plan, nail: (plan.nail ?? []).map((id) => (session.findIndex((item) => item.id === id) > at ? (back(id)?.id ?? id) : id)) });
    setWritten(null);
    setNotice(null);
  }

  /** Whether this learner has a step in that direction at all (nothing is easier than level 1). */
  const canStep = (by: -1 | 1) => {
    const model = readModelView();
    return targetLevel(model, stepDifficulty(difficulty, by), startNow()) !== targetLevel(model, difficulty, startNow());
  };

  /** Take the last change of level back; the sitting then stops suggesting. */
  function undoLevel() {
    if (!notice) return;
    autoOff.current = true;
    changeLevel(notice.undo, null);
  }

  // Which kind of sitting, as one of four words: never the scene or the topic
  // itself here, which the run and the question ids already say.
  const scopeWord = scope.kind === "all" ? "all" : scope.kind === "scene" || scope.kind === "scenes" ? "scene" : scope.kind === "topic" ? "topic" : "other";
  const ended = useRef(false);
  useEffect(() => {
    count(`sit:start:${scopeWord}`);
    // Once per sitting screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Written after every answer, so closing the screen keeps the place. A
  // finished sitting is cleared: reopening means "again", not the summary.
  useEffect(() => {
    if (at >= session.length) {
      sessionStore.clear();
      // An anonymous total: a sitting was finished (`usage/keys.ts`).
      if (session.length > 0 && !ended.current) {
        ended.current = true;
        count(`sit:end:${scopeWord}`);
        // The visit got as far as a finished round (`metrics/funnel.ts`): once per tab session.
        funnelStep("first_round");
      }
      return;
    }
    ended.current = false;
    sessionStore.write({ key: sessionKey, ids: session.map((i) => i.id), at, outcomes, savedAt: new Date().toISOString(), plan });
  }, [session, at, outcomes, sessionKey, plan, scopeWord]);

  function record(id: string, outcome: Outcome, given?: string, ms?: number, mode?: AnswerMode) {
    const answered = session[at];
    const firstAnswer = Boolean(answered) && !answeredBefore(outcomes, id);
    // Written as it happens rather than at the end: history, model, memory and
    // the day, by the rules in `record.ts` (the first answer only teaches).
    if (answered) {
      // The same subject's other forms, from what this sitting can draw on:
      // a review asked in another form moves the card that was due.
      const subject = subjectOf(answered);
      const siblings = subject.startsWith("item:") ? [] : [...packItems, ...beyondItems].filter((item) => subjectOf(item) === subject);
      commitAnswer({ item: answered, outcome, first: firstAnswer, kind: "taught", how: { given, ms, ...(mode ? { mode } : {}) } }, new Date(), siblings);
      // …and an anonymous total per question, first answers only. A kept word
      // is the learner's own and is not a question of the pack: not counted.
      if (firstAnswer && answered.kind !== "recall") count(`step:${answered.id}:${outcome}`);
    }

    setOutcomes((previous) => [...previous, { id, outcome }]);

    // The level listens to the same first answers. Applied to the questions
    // still ahead, said in a line under the next question, one tap takes it back.
    if (firstAnswer && !autoOff.current && !nail) {
      const nudge = nudgeAfter(outcomes, { id, outcome }, nudgeFrom.current);
      if (nudge.step !== 0) stepLevel(nudge.step, true, nudge.right, nudge.answered);
    }

    /**
     * A missed item comes back before the sitting ends.
     *
     * Revealing the answer and moving on makes the session a test with
     * feedback and never a second chance to produce the thing — and for the
     * multiple-choice kinds, Butler & Roediger (2008) is the sharper problem:
     * choosing a wrong option can leave the learner holding it. A skip is not
     * a miss, and does not come back: the learner said "not now".
     *
     * `outcomes` has not been updated yet in this pass, which is exactly the
     * list `withMissed` wants: what was answered BEFORE this one.
     */
    if (nail) {
      // «Nail it»: right once comes back later in its harder form, a miss after
      // two to four others, until each is right twice in a row (`nailNext`).
      const byId = pool();
      const targets = (plan.nail ?? []).map((id) => byId.get(id)).filter((item): item is PracticeItem => item !== undefined);
      setSession((previous) => nailNext({ queue: previous, at, outcomes: [...outcomes, { id, outcome }], targets, pool: byId, once: plan.once === true }));
    } else if (outcome === "wrong") setSession((previous) => withMissed(previous, at, outcomes.map((o) => o.id)));

    setAt((previous) => previous + 1);
  }

  /**
   * A recall answer is also a review answer: the word carries its own
   * schedule (`review.ts`). THE SCHEDULE HEARS THE FIRST ANSWER ONLY, for the
   * reason `record.ts` gives: a word that came back because it was missed is
   * being relearned, and grading it again would move it forward on the
   * strength of short-term memory.
   */
  function recordRecall(id: string, prompt: string, knew: boolean) {
    const word = saved.words.find((w) => w.target.trim().toLocaleLowerCase() === prompt.trim().toLocaleLowerCase());
    if (word && !answeredBefore(outcomes, id)) grade(word, knew);
    record(id, knew ? "right" : "wrong");
  }

  const item: PracticeItem | undefined = session[at];
  return {
    session,
    at,
    outcomes,
    plan,
    dueSeats,
    notice,
    freshWhy,
    why,
    item,
    /** Answered earlier in this sitting, and requeued because it was missed. */
    isRepeat: Boolean(item) && answeredBefore(outcomes, item.id),
    record,
    recordRecall,
    build,
    stepLevel: (by: -1 | 1) => stepLevel(by),
    undoLevel,
    canHarderMix,
    /** The question at `at` is asked written: the learner stepped up in this mix. */
    askWritten: written !== null && at >= written.from,
    stepMixHarder,
    undoMixHarder,
    canStep,
    setDifficulty,
  };
}
