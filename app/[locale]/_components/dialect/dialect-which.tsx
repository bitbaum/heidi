"use client";

import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { DialectId, ItemId } from "@/lib/dialects/register";
import { narrowWith, type Clue } from "@/lib/dialects/pure";

/**
 * "Which dialect am I hearing?" — tick what you noticed, read the reasoning.
 *
 * The forms on the buttons are the register's own headline forms, grouped by
 * the German word they stand for. The answer is `narrowWith`: an area stays
 * in while nothing ticked speaks against it, an empty cell speaks against
 * nothing, and when no area fits every clue the helper says so instead of
 * forcing one. Every line of the reasoning names the areas a form points to.
 *
 * ON A PHONE THE ANSWER IS UNDER THE BUTTONS, a screen away from the thumb
 * that changed it. So below `lg`, once anything is ticked, the verdict also
 * rides along the bottom of the list (above the dock), with a way down to
 * the reasoning. It is the same sentence, hidden from screen readers, which
 * hear the full answer through its live region.
 */
export function DialectWhich({
  clues,
  items,
  dialects,
  reference,
  tag,
  t,
}: {
  clues: readonly Clue[];
  items: readonly ItemId[];
  dialects: readonly { id: DialectId; name: string }[];
  reference: DialectId;
  tag: string;
  t: Dictionary["dialects"];
}) {
  const [picked, setPicked] = useState<readonly string[]>([]);
  const answer = useRef<HTMLDivElement>(null);
  const toAnswer = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    answer.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  };
  const result = narrowWith(clues, dialects.map((d) => d.id), reference, picked);
  const name = (id: DialectId) => dialects.find((d) => d.id === id)?.name ?? id;
  const names = (ids: readonly DialectId[]) => ids.map(name).join(", ");
  // One form per German word: ticking «Hung» unticks «Hunt».
  const toggle = (clue: Clue) =>
    setPicked((now) => (now.includes(clue.id) ? now.filter((p) => p !== clue.id) : [...now.filter((p) => !p.startsWith(`${clue.item}:`)), clue.id]));

  const verdict =
    result.status === "none"
      ? t.hearEmpty
      : fill(result.status === "one" ? t.hearOne : result.status === "several" ? t.hearSeveral : t.hearConflict, { areas: names(result.dialects) });

  return (
    <div className="grid grid-cols-safe gap-x-12 gap-y-8 lg:grid-cols-[1.2fr_1fr] lg:items-start">
      <div className="min-w-0">
        <ul className="flex flex-col divide-y divide-border-subtle border-y border-border-subtle">
          {items.map((item) => {
            const group = clues.filter((c) => c.item === item);
            if (group.length === 0) return null;
            return (
              <li key={item} className="min-w-0 py-3">
                <p className="kicker mb-2">{(t.items as Record<string, string>)[item]}</p>
                <div className="flex flex-wrap gap-2">
                  {group.map((clue) => (
                    <button
                      key={clue.id}
                      type="button"
                      lang={tag}
                      aria-pressed={picked.includes(clue.id)}
                      onClick={() => toggle(clue)}
                      className="choice min-h-11 px-4 font-heading text-lg font-semibold"
                    >
                      {clue.form}
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
        {picked.length > 0 && (
          <div aria-hidden="true" className="sticky bottom-[var(--dock-room)] z-10 mt-3 flex items-center gap-3 rounded-control border border-border-strong bg-surface-page px-4 py-2 lg:hidden">
            <p className="mb-0 line-clamp-2 min-w-0 flex-1 text-sm font-semibold leading-snug text-fg-primary">{verdict}</p>
            <button type="button" tabIndex={-1} onClick={toAnswer} className="inline-flex min-h-11 shrink-0 items-center text-sm text-link underline underline-offset-4">
              {t.hearWhy} ↓
            </button>
          </div>
        )}
      </div>

      <div ref={answer} className="min-w-0 scroll-mt-anchor lg:sticky lg:top-24" aria-live="polite">
        <p className={`mb-0 max-w-measure font-heading text-xl font-semibold leading-snug tracking-display ${result.status === "none" ? "text-fg-muted" : "text-fg-primary"}`}>
          {verdict}
        </p>
        {result.zurich && <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.hearZurich}</p>}
        {result.reasons.length > 0 && (
          <>
            <p className="kicker mb-2 mt-6">{t.hearWhy}</p>
            <ul className="flex flex-col gap-2">
              {result.reasons.map((clue) => {
                const [before, after] = t.hearReason.split("{form}");
                return (
                  <li key={clue.id} className="max-w-measure text-base leading-relaxed text-fg-secondary">
                    {before}
                    <span lang={tag} className="font-semibold text-dialect">
                      {clue.form}
                    </span>
                    {fill(after ?? "", { areas: names(clue.dialects) })}
                    {clue.unknown.length > 0 && <span className="block text-sm text-fg-muted">{fill(t.hearUnknown, { areas: names(clue.unknown) })}</span>}
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={() => setPicked([])} className="mt-4 inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
              {t.hearReset}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
