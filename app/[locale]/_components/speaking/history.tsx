"use client";

import type { Dictionary } from "@/lib/i18n";
import type { Take } from "@/lib/domain/speaking/take";
import type { Num } from "./take-figures";

type T = Dictionary["speaking"];

/** The takes this browser kept, newest first, each with a way to forget it. */
export function History({ t, num, takes, forget }: { t: T; num: Num; takes: Take[]; forget: (id: string) => void }) {
  return (
    <div className="mt-8">
      <h3 className="font-heading text-lg leading-tight text-fg-primary">{t.historyTitle}</h3>
      <ul className="mt-3 grid grid-cols-safe gap-px overflow-hidden rounded-control border border-border-subtle bg-border-subtle">
        {takes.slice(0, 10).map((take) => (
          <li key={take.id} className="flex items-center justify-between gap-3 bg-surface-page px-3 py-3">
            <span className="min-w-0">
              {/* `historyUnwritten`, NOT `historyEmpty`. A take in this list is
                  by definition a recording that happened — it has a duration
                  and a pause count printed under it — and labelling it
                  "nothing recorded yet" was the row calling itself absent
                  while showing its own measurements. */}
              <span className="block truncate text-sm text-fg-primary">
                {take.said || take.about || t.historyUnwritten}
              </span>
              <span className="mt-0.5 block font-mono text-caption uppercase tracking-caps text-fg-muted">
                {num(Math.round(take.delivery.speechMs / 1000))} {t.seconds} ·{" "}
                {num(take.delivery.pauseCount)} {t.pauseLabel}
              </span>
            </span>
            <button
              type="button"
              onClick={() => forget(take.id)}
              className="min-h-11 shrink-0 px-2 font-mono text-caption uppercase tracking-caps text-fg-muted"
            >
              {t.deleteTake}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
