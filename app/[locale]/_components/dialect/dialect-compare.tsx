"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Cell, DialectId, ItemId } from "@/lib/dialects/register";
import { compareCells } from "@/lib/dialects/pure";
import { CellSources, Form } from "./dialect-forms";

const FIELD = "min-h-12 w-full min-w-0 rounded-control border border-border-strong bg-surface-card px-3 text-base font-semibold text-fg-primary";

/**
 * The same everyday words in two dialects, side by side.
 *
 * TWO COLUMNS AND NO TABLE WIDER THAN THE PHONE. A seven-column table of
 * dialects is the honest shape of the data and unreadable at 390px; nobody
 * compares seven things at once anyway. A reader picks two — Zurich is the
 * first by default, because it is the course — and every row is the word in
 * German above its two forms. The red is the part that differs.
 *
 * It receives the register's cells as plain data; the arithmetic is
 * `lib/dialects/pure.ts`, which is tested without a browser.
 */
export function DialectCompare({
  cells,
  items,
  dialects,
  initial,
  tag,
  lessons,
  t,
}: {
  cells: readonly Cell[];
  items: readonly ItemId[];
  dialects: readonly { id: DialectId; name: string }[];
  initial: readonly [DialectId, DialectId];
  tag: string;
  /** Where the course teaches the Zurich form of an item, when it does. */
  lessons: Partial<Record<ItemId, string>>;
  t: Dictionary["dialects"];
}) {
  const id = useId();
  const [left, setLeft] = useState<DialectId>(initial[0]);
  const [right, setRight] = useState<DialectId>(initial[1]);
  const rows = useMemo(() => compareCells(cells, items, left, right), [cells, items, left, right]);
  const count = (verdict: string) => String(rows.filter((r) => r.verdict === verdict).length);
  const labels = { notAttested: t.notAttested, also: t.also };

  const picker = (which: "left" | "right", value: DialectId, set: (d: DialectId) => void, label: string) => (
    <div className="min-w-0">
      <label htmlFor={`${id}-${which}`} className="kicker mb-2 block">
        {label}
      </label>
      <select id={`${id}-${which}`} value={value} onChange={(e) => set(e.target.value as DialectId)} className={FIELD}>
        {dialects.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {picker("left", left, setLeft, t.pickLeft)}
        {picker("right", right, setRight, t.pickRight)}
      </div>
      <p aria-live="polite" className="mb-0 mt-4 text-sm text-fg-muted">
        {fill(t.tally, { different: count("different"), same: count("same"), unknown: count("unknown") })}
      </p>

      <ul className="mt-4 flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
        {rows.map((row) => (
          <li key={row.item} className="min-w-0 py-4">
            <p className="kicker mb-2 flex items-baseline justify-between gap-3">
              <span>{(t.items as Record<string, string>)[row.item]}</span>
              {row.verdict === "same" && <span>{t.same}</span>}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:gap-6">
              <Form cell={row.left} marked={row.marked?.left} tag={tag} labels={labels} />
              <Form cell={row.right} marked={row.marked?.right} tag={tag} labels={labels} />
            </div>
            <details className="mt-2">
              <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-fg-muted underline-offset-4 hover:text-fg-primary hover:underline">
                {t.details}
              </summary>
              <div className="flex flex-col gap-2 pb-2">
                {[row.left, ...(left === right ? [] : [row.right])].map((cell) => (
                  <div key={cell.dialect} className="min-w-0">
                    <p className="mb-0 text-sm font-semibold text-fg-secondary">{dialects.find((d) => d.id === cell.dialect)?.name}</p>
                    {cell.note && <p className="mb-0 max-w-measure text-sm leading-relaxed text-fg-secondary">{(t.notes as Record<string, string>)[cell.note]}</p>}
                    <CellSources cell={cell} label={t.sourceLabel} />
                  </div>
                ))}
                {lessons[row.item] && (
                  <Link href={lessons[row.item] as string} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
                    {t.lesson} →
                  </Link>
                )}
              </div>
            </details>
          </li>
        ))}
      </ul>
      <p className="mb-0 mt-4 max-w-measure text-sm leading-relaxed text-fg-muted">{t.compareNote}</p>
    </div>
  );
}
