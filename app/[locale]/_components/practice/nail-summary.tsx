"use client";

import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useDisplay } from "../course/use-display";
import { recapOf } from "@/lib/domain/practice/answer";
import { nailSummary } from "@/lib/domain/practice/nail";
import type { SavedSession } from "@/lib/domain/practice/resume";
import type { PracticeItem } from "@/lib/domain/practice/types";
import { Ending, EndingPart, ENDING_PRIMARY, ENDING_QUIET } from "../shared/ending";
import { Meaning } from "../shared/meaning";
import { CloseLink } from "../session/links";

/**
 * The end of a «Nail it» drill (`nail.ts`): how many are known, how many
 * answers it took, and the ones missed most, named — short, because the drill
 * itself was the work. One button: the next drill on the same scope, which
 * takes the next subjects not known yet.
 */
export function NailSummary({
  t,
  sessionT,
  targets,
  outcomes,
  once = false,
  pool,
  closeHref,
  onRestart,
}: {
  t: Dictionary["practice"]["nail"];
  sessionT: Dictionary["session"];
  targets: readonly string[];
  outcomes: SavedSession["outcomes"];
  /** A fresh mix: each question was asked once (`nail.ts`). */
  once?: boolean;
  /** Every question of the drill, by id, to name the ones missed most. */
  pool: ReadonlyMap<string, PracticeItem>;
  closeHref: string;
  onRestart: () => void;
}) {
  const display = useDisplay();
  const summary = nailSummary(targets, outcomes, once);
  const hardest = summary.hardest.map((id) => pool.get(id)).filter((item): item is PracticeItem => Boolean(item));
  return (
    <Ending
      title={fill(t.doneTitle, { n: String(summary.nailed), total: String(summary.total) })}
      line={fill(t.answers, { answers: String(summary.answers), straight: String(summary.straight) })}
      primary={
        <button type="button" onClick={onRestart} className={ENDING_PRIMARY}>
          {t.again}
        </button>
      }
      secondary={
        <CloseLink href={closeHref} className={ENDING_QUIET}>
          {sessionT.finish}
        </CloseLink>
      }
    >
      {hardest.length > 0 && (
        <EndingPart title={t.hardest}>
          <ul className="flex flex-col gap-3">
            {hardest.map((item) => (
              <li key={item.id} className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                <span lang={display.tag} dir={display.dir} className="wrap-anywhere font-heading text-lg font-semibold text-dialect">
                  {recapOf(item).dialect}
                </span>
                {recapOf(item).german && (
                  <span lang={display.bridgeTag} className="wrap-anywhere text-base text-fg-secondary">
                    <Meaning text={recapOf(item).german!} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </EndingPart>
      )}
    </Ending>
  );
}
