"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { useStorageReady } from "@/lib/browser/store";
import { fill } from "@/lib/i18n/fill";
import { plural } from "@/lib/i18n/plural";
import { localDay, view } from "@/lib/domain/progress/streak";
import { setWeekGoal } from "./streak-store";
import { useStreakView } from "./sync-stores";

/**
 * How many days a week the learner aims for.
 *
 * It sat in the today card, between the button and the week's cells: a
 * setting, read on every visit by somebody who set it once. It lives under
 * «Mehr» now, with the note about bridged days it explains.
 */
export function WeekGoal({ t, locale }: { t: Dictionary["streak"]; locale: Locale }) {
  const stored = useStreakView();
  const ready = useStorageReady();
  const [now] = useState(Date.now);
  if (!ready) return null;
  const v = view(stored, localDay(new Date(now)));
  return (
    <div>
      <label className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-base text-fg-primary">
        {t.goalLabel}
        <select
          value={v.weekGoal}
          onChange={(e) => setWeekGoal(Number(e.target.value))}
          className="min-h-11 rounded-control border border-border-subtle bg-surface-card px-2 text-base text-fg-primary"
        >
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>
              {plural(t.goalDays, n, locale)}
            </option>
          ))}
        </select>
      </label>
      {v.best > v.current && <p className="mb-0 mt-1 text-sm text-fg-muted">{plural(t.best, v.best, locale)}</p>}
      {v.current > 0 && v.freezes > 0 && <p className="mb-0 mt-1 text-sm text-fg-muted">{fill(t.freezes, { n: String(v.freezes) })}</p>}
    </div>
  );
}
