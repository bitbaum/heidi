"use client";

import { useState } from "react";
import { useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { partToRun } from "@/lib/domain/situations/progress";
import type { SceneOutline } from "@/lib/domain/situations/scene";
import { readMemoryView, readModelView } from "../../sync/sync-stores";

/**
 * The small line over a situation's name: what the NEXT run is.
 *
 * «9 Sätze · etwa 5 Min. · Teil 1 von 2». It said «20 Sätze · etwa 6 Min.»,
 * which was the whole situation and not what pressing «Los» began. The figures
 * are the part's own (`planRun`, per part, on the server); WHICH part is next
 * is this learner's, read from their ledger once storage is there
 * (`partToRun`) — until then, and for a first visit, it is part 1.
 */
export function BriefFigures({
  outline,
  figures,
  t,
}: {
  outline: SceneOutline;
  /** Per part: the heard lines its run goes through, and about how long it takes. */
  figures: readonly { follow: number; minutes: number }[];
  t: Dictionary["situationRun"]["brief"];
}) {
  const ready = useStorageReady();
  return <Figures key={ready ? "read" : "first"} outline={outline} figures={figures} t={t} ready={ready} />;
}

function Figures({ outline, figures, t, ready }: React.ComponentProps<typeof BriefFigures> & { ready: boolean }) {
  const [part] = useState(() => (ready ? partToRun(outline, { model: readModelView(), memory: readMemoryView() }, new Date()) : 0));
  const now = figures[part] ?? figures[0];
  if (!now) return null;
  return (
    <p className="kicker mb-0" data-brief-part={part + 1}>
      {fill(t.lines, { n: String(now.follow) })} · {fill(t.minutes, { n: String(now.minutes) })}
      {figures.length > 1 && <> · {fill(t.part, { n: String(part + 1), of: String(figures.length) })}</>}
    </p>
  );
}
