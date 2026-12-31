// experience-exempt: this box holds the transcript of the take recorded above; a second microphone would compete with the page's own recorder
"use client";

import { usable } from "@bitbaum/speechkit";
import type { Dictionary } from "@/lib/i18n";
import { MAX_SAID_LENGTH } from "@/lib/domain/speaking/take";
import { HeardAnalysis } from "./heard-analysis";
import { renderNote } from "./take-figures";
import type { SpeakingTask } from "@/lib/domain/speaking/tasks";
import type { TakeState } from "./use-take";
import { useParams } from "next/navigation";
import { CapNotice } from "../teaser/cap-notice";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";

type T = Dictionary["speaking"];

/**
 * The words. Only once there is something to transcribe, and only when the
 * recording was worth keeping.
 */
export function SaidPanel({ t, take, task }: { t: T; take: TakeState; task: SpeakingTask }) {
  // The page's locale, for the way on at a cap: read here rather than handed down through every speaking screen.
  const params = useParams<{ locale?: string }>();
  const locale = params.locale && isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const { recorder, transcribes, variety, said, saveSaid, hearing, heardFailed, unreadable, grammar, grammarWhy, unsure, hesitated, language, ask, asking, suggestion, askedOnce, asked, num } = take;
  if (!recorder.delivery || !usable(recorder.delivery)) return null;
  /**
   * WHAT «CHECK IT» MAY DO (`mayRewrite`): rewrite the words on screen, or
   * only ask whether the meaning got across. The rewrite is the taught
   * variety's, and on a machine transcript only where its error rate allows
   * judging forms: on French and Italian it rewrote the recogniser's
   * sentence, against the rule the transcribe route had just applied. Nor
   * on a transcript the recogniser itself was unsure of (`unsure`): its words
   * are likely its guess.
   */
  const rewrites = Boolean(variety?.rewrites) && !(transcribes && unsure);
  return (
    <div className="mt-6 border-t border-border-subtle pt-5">
      <label htmlFor="said" className="block font-heading text-lg leading-tight text-fg-primary">
        {transcribes ? t.heardTitle : t.saidTitle}
      </label>
      {/* READ FROM THE PACK, not assumed: WHY the learner types is a fact
          about THIS variety. Where a recogniser hears it but writes the
          standard language (`recognised`, not `transcribable`), it throws
          the forms away; where none hears it, nothing writes it down. Both
          name the variety ({variety}): the second sentence was "Swiss
          German" on the Romansh course, and hidden on Zurich, the one
          course it was written for.

          In the transcribing mode the opposite sentence is the true one,
          and it says the thing a learner must be able to act on: the
          text is a machine's and they are the one who decides. */}
      <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-muted">{transcribes ? t.heardWhy : variety?.recognised ? t.saidWhyTranslated : t.saidWhy}</p>

      {hearing && <p className="mt-3 font-mono text-sm text-fg-muted">{t.hearing}</p>}
      {(heardFailed || unreadable) && <p className="mt-3 text-sm text-fg-muted">{t.heardFailed}</p>}
      {/* The recogniser's own doubt (`machineUnsure`), beside its words. */}
      {transcribes && unsure && (
        <p role="status" data-heard-unsure className="mt-3 text-sm leading-relaxed text-fg-primary">
          {t.heardUnsure}
        </p>
      )}

      <textarea
        id="said"
        value={said}
        onChange={(event) => saveSaid(event.target.value.slice(0, MAX_SAID_LENGTH))}
        rows={3}
        placeholder={transcribes ? t.heardPlaceholder : t.saidPlaceholder}
        className="mt-3 w-full rounded-control border border-border-subtle bg-surface-page p-3 text-base text-fg-primary"
      />

      {transcribes && (grammar !== undefined || hesitated !== undefined) && (
        <HeardAnalysis t={t} num={num} grammar={grammar} grammarWhy={grammarWhy} lang={variety?.recognitionLang ?? ""} hesitated={hesitated} />
      )}

      {language.length > 0 && (
        <ul className="mt-4 grid grid-cols-safe gap-2">
          {language.map((note, i) => (
            <li key={`${note.id}-${i}`} className="text-sm leading-relaxed text-fg-secondary">
              {renderNote(t, num, note)}
            </li>
          ))}
        </ul>
      )}

      {/* THE TAUGHT VARIETY, WHERE ITS WORDS MAY BE REWRITTEN. The check
          behind this button is the course's gate and a rewrite into the
          course's variety; offered on a Standard German take it called
          «nicht» a foreign form, and on a French machine transcript it
          corrected the recogniser. Those takes get the meaning question
          below instead, and their grammar from the analysis above. */}
      {rewrites && (
        <button
          type="button"
          onClick={() => void ask()}
          disabled={!said.trim() || asking}
          className="mt-4 min-h-12 rounded-control border border-border-strong px-5 text-base font-semibold text-fg-primary disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-fg-muted"
        >
          {asking ? t.checking : t.saidCheck}
        </button>
      )}

      {/* EVERY OTHER TAKE, WITH A TASK. One question — did the meaning get
          across — asked of the transcript, and only when the learner presses
          this. No rewrite and no gate: the words are a machine's, or a
          language the learner already holds. */}
      {!rewrites && task.kind === "say" && (
        <button
          type="button"
          onClick={() => void ask()}
          disabled={!said.trim() || asking}
          className="mt-4 min-h-12 rounded-control border border-border-strong px-5 text-base font-semibold text-fg-primary disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-fg-muted"
        >
          {asking ? t.checking : t.meaningCheck}
        </button>
      )}
      {suggestion && (
        <div className="mt-4 border-l-2 border-border-strong pl-4">
          <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.suggestionTitle}</p>
          <p className="mt-2 text-base leading-relaxed text-fg-primary">{suggestion.better}</p>
          {suggestion.why && <p className="mt-2 text-sm leading-relaxed text-fg-secondary">{suggestion.why}</p>}
          {suggestion.flagged && suggestion.flagged.length > 0 && (
            <p className="mt-2 text-sm leading-relaxed text-danger">{t.flaggedSuggestion}</p>
          )}
        </div>
      )}
      {/* WHICH KIND OF NOTHING. A limit, a model that could not be reached and
          a model with nothing to add used to print the same line, so a learner
          who had hit the limit kept pressing. Each has its own sentence, on
          either variety; "nothing to add" stays the dialect's, where an
          improvement was what was asked for. */}
      {askedOnce && !asking && asked === "limit" && (
        <p role="status" data-check="limit" className="mb-0 mt-3 text-sm leading-relaxed text-fg-primary">{t.checkLimit}</p>
      )}
      {askedOnce && !asking && (asked === "guest" || asked === "daily" || asked === "plan" || asked === "paused") && <CapNotice kind={asked} t={t.caps} locale={locale} />}
      {askedOnce && !asking && asked === "failed" && (
        <p role="status" data-check="failed" className="mb-0 mt-3 text-sm leading-relaxed text-fg-primary">{t.checkFailed}</p>
      )}
      {rewrites && askedOnce && !asking && !suggestion && asked === "nothing" && (
        <p role="status" data-check="nothing" className="mb-0 mt-3 text-sm text-fg-muted">{t.noSuggestion}</p>
      )}
    </div>
  );
}
