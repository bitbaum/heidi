"use client";

import Link from "next/link";
import { useMemo } from "react";
import { masteryOf, type Plan } from "@/lib/domain/mastery/mastery";
import type { PanelText } from "@/lib/domain/mastery/panel";
import { fill } from "@/lib/i18n/fill";
import { useLedger } from "./mastery-panel";

/**
 * Several topics, one line each: name, percentage, bar. The vocabulary page
 * lists its word groups this way. The number is `masteryOf` on the same plan
 * the topic's own panel reads (`planFor`), so it agrees with it.
 */
export function MasteryList({ rows, t }: { rows: readonly { key: string; title: string; href?: string; plan: Plan }[]; t: PanelText }) {
  const ledger = useLedger();
  const values = useMemo(() => (ledger ? rows.map((row) => masteryOf(row.plan, ledger).percent) : null), [ledger, rows]);
  return (
    <section aria-labelledby="mastery-list-title" className="min-w-0">
      <h2 id="mastery-list-title" className="kicker mb-2">
        {t.title}
      </h2>
      <ul className="m-0 grid grid-cols-safe list-none gap-x-6 p-0 sm:grid-cols-2">
        {rows.map((row, i) => {
          const value = values?.[i] ?? null;
          const name = row.href ? (
            <Link href={row.href} className="min-w-0 text-fg-primary underline-offset-4 hover:underline">
              {row.title}
            </Link>
          ) : (
            <span className="min-w-0">{row.title}</span>
          );
          return (
            <li key={row.key} data-mastery-key={row.key} data-mastery={value ?? ""} className="min-w-0 border-b border-border-subtle py-2">
              <div className="flex min-w-0 items-baseline justify-between gap-3 text-base">
                {name}
                <span className="shrink-0 tabular-nums text-fg-secondary">{value === null ? " " : fill(t.percent, { n: String(value) })}</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-border-subtle" aria-hidden="true">
                <div className="h-full bg-fg-primary" style={{ width: `${value ?? 0}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
