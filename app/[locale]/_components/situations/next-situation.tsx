import type { Dictionary } from "@/lib/i18n";
import type { NextReason } from "@/lib/domain/situations/next";

/**
 * The situation recommended next, named with its reason — the small block an
 * ending shows above its one button (`shared/ending.tsx`, `mark`).
 *
 * ONE SHAPE, used by every ending that hands on to a situation: the run's own,
 * practice, the test and the warm-up. The reason is a closed id the
 * dictionaries render (`situationRun.why`), so no screen writes its own.
 */
export function NextSituationMark({ title, why, t }: { title: string; why: NextReason; t: Dictionary["situationRun"] }) {
  return (
    <div data-next-situation>
      <p className="kicker mb-1">{t.ending.next}</p>
      <p className="mb-0 font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">{title}</p>
      <p className="mb-0 mt-1 text-base leading-relaxed text-fg-secondary">{t.why[why]}</p>
    </div>
  );
}
