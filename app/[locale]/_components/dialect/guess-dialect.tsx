"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { GuessRound } from "@/lib/dialects/guess";

/**
 * «Guess the dialect»: one form, four areas, a reveal that teaches.
 *
 * WHY IT IS WORTH A TAP. The answer is a count, not an opinion: «76 % of
 * places in the Valais say lotz», and who comes second. A wrong guess is
 * usually the runner-up, so the reveal turns it into the thing worth knowing
 * («Bern, yes, but Solothurn even more»). No score is stored: it is play.
 */
export function GuessDialect({
  rounds,
  names,
  tag,
  bridgeTag,
  t,
}: {
  rounds: readonly GuessRound[];
  names: Readonly<Record<string, string>>;
  tag: string;
  bridgeTag: string;
  t: Dictionary["dialect"]["grid"];
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const round = rounds[index % rounds.length];
  if (!round) return null;
  const done = picked !== null;
  const right = picked === round.answer;

  return (
    <div data-guess className="rounded-control border border-border-subtle p-5">
      <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.guessLead}</p>
      <p className="mt-2">
        <span lang={tag} className="font-heading text-display font-semibold leading-tight text-dialect">
          {round.form}
        </span>
        <span className="ml-3 text-lg text-fg-secondary">
          «<span lang={bridgeTag}>{round.meaning}</span>»
        </span>
      </p>
      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {round.options.map((area) => {
          const isAnswer = area === round.answer;
          const state = !done ? "" : isAnswer ? "border-2 border-fg-primary bg-surface-page" : area === picked ? "opacity-60 line-through" : "opacity-60";
          return (
            <button
              key={area}
              type="button"
              disabled={done}
              data-guess-option={area}
              onClick={() => {
                setPicked(area);
                setScore((s) => ({ right: s.right + (area === round.answer ? 1 : 0), total: s.total + 1 }));
              }}
              className={`choice min-h-11 px-3 text-left text-base ${state}`}
            >
              <span lang={tag}>{names[area] ?? area}</span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="min-h-6">
        {done && (
          <div className="mt-4" data-guess-reveal>
            <p className="font-medium text-fg-primary">{right ? t.guessRight : t.guessWrong}</p>
            <p className="mt-1 text-base leading-relaxed text-fg-secondary">
              {fill(t.guessReveal, { percent: String(round.percent), area: names[round.answer] ?? round.answer, form: round.form, meaning: round.meaning })}{" "}
              {round.runnerUp && fill(t.guessRunnerUp, { area: names[round.runnerUp.area] ?? round.runnerUp.area, percent: String(round.runnerUp.percent) })}
            </p>
            <p className="mt-1 font-mono text-caption text-fg-muted">SDS {round.map}</p>
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <span className="font-mono text-caption text-fg-muted">
          {score.total > 0 && fill(t.guessScore, { right: String(score.right), total: String(score.total) })}
        </span>
        {done && (
          <button
            type="button"
            data-guess-next
            onClick={() => {
              setIndex((i) => i + 1);
              setPicked(null);
            }}
            className="inline-flex min-h-11 items-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90"
          >
            {t.guessNext}
          </button>
        )}
      </div>
    </div>
  );
}
