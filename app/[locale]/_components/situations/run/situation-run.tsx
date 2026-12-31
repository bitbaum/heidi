"use client";

import { count } from "@/lib/browser/count";

import { useEffect, useMemo, useState } from "react";
import { commitAnswer } from "@/lib/browser/record-answer";
import { modeOf } from "@/lib/domain/practice/record";
import type { AnswerMode } from "@/lib/domain/practice/stats";
import { runStore } from "@/lib/browser/practice-stores";
import { useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { partAfter, situationProgress } from "@/lib/domain/situations/progress";
import { answerRun, beginRun, endRun, ledgerItem, openRun, planRun, runOver, type RunOutcome, type RunPlan, type StoredRun } from "@/lib/domain/situations/run";
import { outlineOf, type RunScene } from "@/lib/domain/situations/scene";
import { useDisplay } from "../../course/use-display";
import { QuestionCard } from "../../exercises/question-card";
import { AnswerHow } from "../../exercises/answer-how";
import { wayFor } from "@/lib/domain/practice/ladder";
import { SessionSettings } from "../../session/settings";
import { ExerciseWordsProvider, type ExerciseWords } from "../../exercises/words";
import { SessionFrame } from "../../session/frame";
import { readMemoryView, readModelView, readStatsView } from "../../sync/sync-stores";
import { knownToday } from "@/lib/domain/practice/today";
import type { SituationKit } from "../situation-kit";
import { useSituations } from "../use-situations";
import { conventionText } from "./convention";
import { FollowStep } from "./follow-step";
import { LeadLines } from "./lead-lines";
import { ReplayStep } from "./replay-step";
import { RunEnding, type LessonHandover, type PlayHandover, type ReadingHandover } from "./run-ending";
import { SpeakStep } from "./speak-step";
import { LineVoices } from "../line-voices";

type Props = {
  scene: RunScene;
  kit: SituationKit;
  /** The words the build exercise reads (`exercises/words.tsx`). */
  words: ExerciseWords;
  sessionT: Dictionary["session"];
  speakingT: Dictionary["speaking"];
  /** Where closing goes: the situation's opener. */
  closeHref: string;
  /** The text of this situation on the reading shelf, when there is one. */
  reading?: ReadingHandover;
  /** A round with someone else on this situation's questions, when it has enough (G01). */
  play?: PlayHandover;
  /** The lesson this run was opened from: its end goes back to the lesson's test. */
  lesson?: LessonHandover;
  /** Opened from a page that waits for them (an organisation's): the end's one button goes back there and says so. */
  backLabel?: string;
  /** «Started fresh because …» (`learning.resume`, L05). */
  freshT?: Dictionary["learning"]["resume"];
  /** The last part was gone through: a conversation somebody had written is a lesson done (`made/made-conversation.tsx`). */
  onEnded?: () => void;
};

/**
 * The guided run of one situation, on the session screen.
 *
 * THE RULES ARE NOT HERE. Which steps a run has, how it is resumed and what
 * its ending says are `lib/domain/situations/run.ts`; this holds the place in
 * the run, writes each answer into the one ledger (`commitAnswer` with the
 * step's own practice item — `ledgerItem`), and draws one step per screen.
 *
 * PLANNED ONCE, AFTER STORAGE IS READ. The plan depends on what this learner
 * has already been asked, which only the browser knows — and it must not move
 * under them as their own answers are written, so it is state, not derived.
 * A run left half way comes back at its step (`openRun`).
 */
export function SituationRun(props: Props) {
  const ready = useStorageReady();
  if (!ready) return <SessionFrame t={props.sessionT} closeHref={props.closeHref} />;
  return (
    <ExerciseWordsProvider {...props.words}>
      {/* The scene's approved recordings, asked for once per run: follow and replay play them (S04). */}
      <LineVoices scene={props.scene.id}>
        <Run {...props} />
      </LineVoices>
    </ExerciseWordsProvider>
  );
}

function Run({ scene, kit, words, sessionT, speakingT, closeHref, reading, play, lesson, backLabel, freshT, onEnded }: Props) {
  const display = useDisplay();
  const { t } = kit;
  const [{ plan, run, fresh }, setState] = useState<{ plan: RunPlan; run: StoredRun; fresh?: "stale" | "changed" | null }>(() => {
    const now = new Date();
    // What was answered right today, anywhere, is read in this run rather than asked again (`withKnownRead`).
    const opened = openRun(scene, runStore.read(), { model: readModelView(), memory: readMemoryView(), now, knownToday: knownToday(readStatsView(), now) });
    return { plan: opened.plan, run: opened.run, fresh: opened.fresh };
  });
  const over = runOver(run);
  // A run counts as started when its first step is on screen: once per plan.
  useEffect(() => {
    if (run.at === 0 && run.answers.length === 0) count(`run:start:${scene.id}:${plan.part}`);
    // Only when the plan changes: a new run, or the next part.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.seed, plan.part]);

  // «Weiter mit Teil 2»: the next part of the same situation, on the same
  // screen. Planned now, from the ledger as this run's answers left it.
  function nextPart(part: number) {
    const now = new Date();
    const next = planRun(scene, { model: readModelView(), memory: readMemoryView(), now, part, knownToday: knownToday(readStatsView(), now) });
    setState({ plan: next, run: beginRun(next, now) });
  }

  // The place is written after every step, so closing the screen keeps it. A
  // finished run is cleared: opening the situation again means "again".
  useEffect(() => {
    if (over) runStore.clear();
    else runStore.write(run);
  }, [run, over]);
  const ended = over && plan.part + 1 >= plan.brief.parts;
  useEffect(() => {
    if (ended) onEnded?.();
    // Once per run gone through, whatever the caller hands in on a later render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended]);

  const step = plan.steps[run.at];

  // Tap the words or write the line: Heidi's choice, from the line's rung in
  // the learner's record (`ladder.ts`), read when the step arrives. No switch.
  const writing = useMemo(
    () => step?.kind === "build" && step.write !== undefined && wayFor(step.write, readStatsView()) === "type",
    // Once per step: answering writes the record, and the way must not change under the answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step?.id],
  );
  function done(outcome: RunOutcome, how?: { given?: string; ms?: number; mode?: AnswerMode; close?: boolean }) {
    if (!step) return;
    const item = ledgerItem(step);
    // The same ledger as practice: history, model, memory and the day. A line
    // only read, a line said and the replay have nothing the ledger keeps.
    if (item && outcome !== "done") {
      const typed = step.kind === "build" && writing && Boolean(step.write);
      commitAnswer({ item, outcome, first: true, kind: "taught", how: { ...how, mode: how?.mode ?? (typed ? "type" : modeOf(item)) } });
      // An anonymous total per question: which ones everybody gets wrong (`usage/keys.ts`).
      count(`step:${item.id}:${outcome}`);
      if (step.kind === "build" && writing && step.write) count("effort:write");
    }
    if (run.at + 1 >= plan.steps.length) count(`run:end:${scene.id}:${plan.part}`);
    setState((before) => ({ plan: before.plan, run: answerRun(before.run, outcome, new Date()) }));
  }

  if (over || !step) {
    return <Ended key={`${plan.seed}:${plan.part}`} scene={scene} kit={kit} plan={plan} answers={run.answers} sessionT={sessionT} closeHref={closeHref} reading={reading} play={play} lesson={lesson} backLabel={backLabel} onNextPart={nextPart} />;
  }

  const total = plan.steps.length;
  return (
    <SessionFrame
      t={sessionT}
      closeHref={closeHref}
      progress={{ n: run.at + 1, done: run.at, total, label: fill(t.follow.progress, { n: String(run.at + 1), total: String(total) }) }}
      // The same sheet as a sitting's, behind the same sliders: here it holds
      // only what a run has to choose — whether a right answer moves on.
      about={<SessionSettings label={kit.titles[scene.id] ?? scene.id} scopes={[]} t={sessionT} />}
      scrollKey={step.id}
    >
      {/* A run left half way that could not be resumed says why (L05). */}
      {freshT && fresh && run.at === 0 && (
        <p className="mb-4 max-w-measure text-sm leading-relaxed text-fg-secondary" data-fresh-why={fresh}>
          {freshT[fresh]}
        </p>
      )}
      {step.kind !== "replay" && <LeadLines lines={step.lead} t={t} />}
      {/* Keyed by step, so no step's state outlives it. */}
      {step.kind === "follow" && <FollowStep key={step.id} step={step} t={t} onDone={done} />}
      {step.kind === "build" && (
        <div key={step.id} data-run-step="build">
          {step.after && (
            <div className="mb-6">
              <p className="kicker mb-1">{t.turn.after}</p>
              <p lang={display.tag} dir={display.dir} className="mb-0 wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-dialect">
                «{step.after.said}»
              </p>
            </div>
          )}
          {conventionText(t, step.convention) && (
            <div data-run-convention className="mb-6">
              <p className="kicker mb-1">{t.follow.convention}</p>
              <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{conventionText(t, step.convention)}</p>
            </div>
          )}
          <AnswerHow.Provider value={{ how: writing ? "type" : "tap", set: () => {}, above: true }}>
            <QuestionCard
              key={writing && step.write ? "write" : "tap"}
              item={writing && step.write ? step.write : step.item}
              reveal="now"
              onAnswer={(_, outcome, given, ms, mode) => done(outcome, { given, ms, mode })}
              onRecall={() => {}}
            />
          </AnswerHow.Provider>
        </div>
      )}
      {step.kind === "speak" && <SpeakStep key={step.id} step={step} lines={scene.lines} t={t} speakingT={speakingT} locale={words.locale} onDone={done} />}
      {step.kind === "replay" && <ReplayStep key={step.id} step={step} lines={scene.lines} t={t} onDone={done} />}
    </SessionFrame>
  );
}

/** The last screen. Read once, as it mounts: the ledger as the run's own answers left it. */
function Ended({
  scene,
  kit,
  plan,
  answers,
  sessionT,
  closeHref,
  reading,
  play,
  lesson,
  backLabel,
  onNextPart,
}: Pick<Props, "scene" | "kit" | "sessionT" | "closeHref" | "reading" | "play" | "lesson" | "backLabel"> & { plan: RunPlan; answers: StoredRun["answers"]; onNextPart: (part: number) => void }) {
  const situations = useSituations(kit);
  const [after] = useState(() => {
    const now = new Date();
    const ledger = { model: readModelView(), memory: readMemoryView() };
    const outline = outlineOf(scene);
    return { progress: situationProgress(outline, ledger, now), nextPart: partAfter(outline, ledger, now, plan.part), memory: ledger.memory, now };
  });
  const ended = endRun(plan, { answers }, { ...after, next: situations.nextAfter(scene.id) });
  return (
    <SessionFrame t={sessionT} closeHref={closeHref} scrollKey="ending" bleed>
      <RunEnding
        kit={kit}
        scene={scene.id}
        ended={ended}
        title={kit.titles[scene.id] ?? scene.id}
        nextTitle={ended.next ? kit.titles[ended.next.scene] : undefined}
        t={kit.t}
        locale={kit.locale}
        closeHref={closeHref}
        reading={reading}
        play={play}
        lesson={lesson}
        backLabel={backLabel}
        onNextPart={onNextPart}
      />
    </SessionFrame>
  );
}
