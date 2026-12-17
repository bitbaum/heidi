"use client";

import { usable } from "@bitbaum/speechkit";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import type { RunOutcome, SpeakStep as Step } from "@/lib/domain/situations/run";
import { useDisplay } from "../../course/use-display";
import { Actions, PRIMARY, QUIET } from "../../exercises/actions";
import { PROMPT_TEXT } from "../../exercises/chrome";
import { useMeaning } from "../../shared/use-meaning";
import { RecordControl } from "../../speaking/record-control";
import { renderNote } from "../../speaking/take-figures";
import { TakePlayback } from "../../speaking/take-playback";
import { usePlan } from "../../speaking/use-plan";
import { useTake } from "../../speaking/use-take";
import { understoodPlan } from "@/lib/domain/speaking/understood";
import { UnderstoodCheck } from "./understood-check";
import { TurnLoop } from "./turn-loop";
import type { RunLine } from "@/lib/domain/situations/scene";
import { useState } from "react";

/**
 * Say one line of the situation aloud.
 *
 * THE SPEAKING SCREEN'S OWN RECORDER, held to this scene and opened on this
 * line (`usePlan({ scene, task })`), so a take made here is a take of that
 * task like any other and shows up in the speaking page's history.
 *
 * WHAT THE SCREEN SHOWS IS WHAT IS KNOWN. Before: the meaning to get across —
 * never the sentence to read out. After: the learner's own recording to hear
 * again, and the line as the pack writes it, to compare by ear and eye. There
 * is no mark and no verdict: nothing here can judge how a dialect line was
 * pronounced (HEIDI.md §7, §8), and the screen does not pretend to.
 *
 * Speaking is never required. «Jetzt nicht sprechen» moves on, and counts as
 * skipped — on a tram, at work, with no microphone.
 */
export function SpeakStep({
  step,
  t,
  speakingT,
  locale,
  lines,
  onDone,
}: {
  step: Step;
  /** The scene's lines: the other side of the spoken turn (`TurnLoop`). */
  lines: readonly RunLine[];
  t: Dictionary["situationRun"];
  speakingT: Dictionary["speaking"];
  locale: Locale;
  onDone: (outcome: RunOutcome) => void;
}) {
  const display = useDisplay();
  const plan = usePlan({ scene: step.scene, task: step.task.id });
  const take = useTake({ locale, plan });
  const { text } = useMeaning();
  const { recorder } = take;
  const heard = recorder.state === "done" && recorder.delivery !== null && usable(recorder.delivery);
  /** After a take that worked on its own: the same line as a spoken turn with the other side (S08). */
  const [talking, setTalking] = useState(false);
  /** What a recogniser is asked, and the line it is held to; null where none hears this course (`understoodPlan`). */
  const target = display.practice.find((v) => v.id === "target");
  const heardAs = target ? understoodPlan(target, display.bridgeTag) : null;
  // The spoken turn checks each take with a recogniser: no plan, no turn.
  if (talking && heardAs) return <TurnLoop step={step} lines={lines} plan={heardAs} t={t} onDone={onDone} />;

  return (
    <div data-run-step="speak">
      {/* WHICH LANGUAGE TO SAY IT IN is the instruction, in words. The
          meaning stood here as «Sag: Gut, das mache ich.», which reads as
          "say this German sentence" (reported 2026-11-28). */}
      <p className="kicker mb-0">{t.turn.speak}</p>
      <p className="mb-0 mt-1 font-heading text-lg font-semibold text-fg-primary">{t.turn.speakIn}</p>
      <p lang={display.bridgeTag} className={`${PROMPT_TEXT} mb-0 wrap-anywhere text-fg-primary`}>
        «{text(step.task.meaning)}»
      </p>

      <div className="mt-8">
        <RecordControl t={speakingT} take={take} />
      </div>

      {heard && recorder.playbackUrl && recorder.delivery && (
        <TakePlayback key={recorder.playbackUrl} t={speakingT} url={recorder.playbackUrl} delivery={recorder.delivery} />
      )}
      {heard && (
        <div className="oc-verdict mt-6 border-t border-border-subtle pt-5">
          <p className="kicker mb-0">{speakingT.modelTitle}</p>
          <p lang={display.tag} dir={display.dir} className="mb-0 mt-2 wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-dialect">
            {step.task.model}
          </p>
        </div>
      )}
      {heard && heardAs && (
        <div className="mt-6 border-t border-border-subtle pt-5" data-turn-offer>
          <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">{t.turnLoop.offer}</p>
          <button
            type="button"
            onClick={() => setTalking(true)}
            className="mt-2 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised"
          >
            {t.turnLoop.open}
          </button>
        </div>
      )}
      {heard && recorder.playbackUrl && heardAs && (
        <UnderstoodCheck key={`heard-${recorder.playbackUrl}`} url={recorder.playbackUrl} line={step.task} plan={heardAs} t={t.turn} locale={locale} />
      )}

      {/* A take that cannot be used says why, in the speaking screen's own words. */}
      {recorder.state === "done" && !heard && take.feedback?.recording[0] && (
        <p role="status" className="mb-0 mt-5 text-center text-base leading-relaxed text-fg-primary">
          {renderNote(speakingT, take.num, take.feedback.recording[0])}
        </p>
      )}

      {recorder.state === "idle" && (
        <p className="mb-0 mt-6 text-center text-sm leading-relaxed text-fg-muted">{t.turn.speakNote}</p>
      )}

      <Actions>
        {heard ? (
          <button type="button" onClick={() => onDone("done")} className={PRIMARY}>
            {t.follow.next}
          </button>
        ) : (
          <button type="button" onClick={() => onDone("skipped")} disabled={recorder.state === "recording"} className={`${QUIET} disabled:cursor-not-allowed disabled:hover:text-fg-muted`}>
            {t.turn.skip}
          </button>
        )}
      </Actions>
    </div>
  );
}
