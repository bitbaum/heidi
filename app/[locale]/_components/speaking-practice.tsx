// experience-exempt: this box holds the transcript of the take recorded above; a second microphone would compete with the page's own recorder
"use client";

import { usable } from "@bitbaum/speechkit";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { TakePlayback } from "./take-playback";
import { History } from "./speaking/history";
import { ProgressStrip } from "./speaking/progress-strip";
import { RecordControl } from "./speaking/record-control";
import { SaidPanel } from "./speaking/said-panel";
import { Measured, TakeFeedback, renderNote } from "./speaking/take-figures";
import { ModelLine } from "./speaking/model-line";
import { NextStep } from "./speaking/next-step";
import { TaskPanel } from "./speaking/task-panel";
import { usePlan } from "./speaking/use-plan";
import { useTake } from "./speaking/use-take";
import { VarietySwitch } from "./speaking/variety-switch";

type T = Dictionary["speaking"];

/**
 * Record yourself, and be told what is actually knowable about it.
 *
 * The half that needs nobody else. It works signed out, alone, on a phone,
 * with an empty calendar above it — which is what makes the page useful on the
 * day before its first round exists.
 *
 * THE SHAPE OF THE SCREEN IS THE SHAPE OF WHAT CAN BE KNOWN, and that shape
 * now has two columns rather than one, because the pack always said it did:
 *
 *   1. WHICH VARIETY. Züridütsch, or the Standard German that the same
 *      learner needs at a doctor's desk. Read from `DISPLAY.practice`, which
 *      reads `varieties.ts`, which reads the pack. Nothing here names a
 *      language, and a pack with one answer renders no switch at all.
 *   2. MEASURED. Durations, counts, and — this is the fix — the LENGTH OF THE
 *      RECORDING beside the time spent speaking. "You spoke for 16 seconds"
 *      is unreadable alone: it is a complete answer or a microphone that gave
 *      up, and only the pair says which. §8 still: no score, anywhere.
 *   3. THE WORDS. On the dialect the learner types them, because §7 says no
 *      recogniser returns this variety and one that pretended to would be
 *      wrong in exactly the way they could not detect. On the bridge Heidi
 *      transcribes, because there the transcript IS their own words — and
 *      then the rate pair, the filled pauses and the gate all have something
 *      to work on.
 *   4. CHECKED. The deterministic gate on those words, then one model
 *      suggestion on top. §6.
 *
 * Nothing in steps 1–2 waits on the network, in either mode, so the
 * measurement is on screen before any of it and a failed transcription costs
 * nothing that was already earned.
 */
export function SpeakingPractice({
  t,
  locale,
  about,
  roundId,
  topicId,
}: {
  t: T;
  locale: Locale;
  /** What this take is practice FOR, when it is for something. */
  about?: string;
  roundId?: string | null;
  topicId?: string | null;
}) {
  const plan = usePlan();
  const take = useTake({ locale, about, roundId, topicId, plan });
  const { recorder, transcribes, takes, ready, forget, feedback, spokenMeasures, spokenFeedback, num } = take;

  return (
    <section aria-labelledby="practice-heading">
      <h2
        id="practice-heading"
        className="font-heading text-section leading-tight tracking-display text-fg-primary"
      >
        {t.practiceTitle}
      </h2>
      <p className="mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.practiceLead}</p>
      {about && <p className="mt-2 font-mono text-caption uppercase tracking-caps text-fg-muted">{about}</p>}

      <VarietySwitch t={t} take={take} />
      <TaskPanel t={t} plan={plan} disabled={recorder.state === "recording" || take.busy} />

      <div className="mt-5 rounded-control border border-border-subtle bg-surface-raised p-4 sm:p-6">
        <RecordControl t={t} take={take} />

        {/* ONE LINE FIRST, THE REST FOLDED.

            A take used to be answered with a grid of up to seven figures and
            then every note at once — a screen of numbers before the one
            sentence that says what to do with them. The first note is that
            sentence (a recording that cannot be used comes before anything
            about delivery), so it stands alone; the figures and the other
            notes are one tap away, under the word for what they are.

            `<details>` rather than a toggle with state: it opens without
            JavaScript, announces itself, and Ctrl-F opens it. */}
        <TakeFeedback
          t={t}
          notes={feedback ? [...feedback.recording, ...feedback.delivery, ...spokenFeedback].map((note) => renderNote(t, num, note)) : []}
          figures={recorder.delivery && usable(recorder.delivery) ? <Measured t={t} num={num} delivery={recorder.delivery} spoken={spokenMeasures} /> : null}
        />

        {/* The learner's own take, in both varieties: heard again, with the
            pauses the measurement found drawn on the bar. */}
        {recorder.playbackUrl && recorder.delivery && usable(recorder.delivery) && recorder.state === "done" && (
          <TakePlayback key={recorder.playbackUrl} t={t} url={recorder.playbackUrl} delivery={recorder.delivery} />
        )}
        <SaidPanel t={t} take={take} task={plan.task} />

        {/* Whether it got across, ONE next step, and the trend on a ladder
            run; then the task's own line — only after the attempt. */}
        <NextStep t={t} take={take} plan={plan} />
        {recorder.delivery && usable(recorder.delivery) && recorder.state === "done" && <ModelLine t={t} task={plan.task} varietyId={take.varietyId} />}

        {/* AFTER a take, not before it.
            This paragraph is the honest one — no grade, nothing about your
            accent, here is what was actually measured — and it was rendered
            unconditionally, which put four lines of caveat directly under the
            record button on a card that was otherwise empty. The first thing a
            visitor met was a careful explanation of what they were not going
            to be told. It answers a question somebody asks when they are
            LOOKING AT NUMBERS, so it belongs next to the numbers. */}
        {recorder.delivery && usable(recorder.delivery) && (
          <p className="mt-6 border-t border-border-subtle pt-4 text-sm leading-relaxed text-fg-muted">{t.noScore}</p>
        )}
      </div>

      {/* The privacy line is a DESCRIPTION, so it has to describe the mode the
          learner is actually in. Printing the signal-only sentence over a
          take that is about to be uploaded would be the one false statement
          this product cannot afford. */}
      <p className="mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">
        {transcribes ? t.privacyTranscribed : t.privacy}
      </p>

      {ready && takes.length > 0 && <ProgressStrip t={t} num={num} takes={takes} />}
      {ready && takes.length > 0 && <History t={t} num={num} takes={takes} forget={forget} />}
    </section>
  );
}
