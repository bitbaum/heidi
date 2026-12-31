"use client";

import { useSyncExternalStore } from "react";
import type { Dictionary } from "@/lib/i18n";
import { type Occasion, occasionToday } from "@/lib/domain/chat/occasions";

const never = () => () => undefined;

/**
 * Something to press when there is nothing to read yet.
 *
 * MOVED HERE FROM `chat.tsx` so both empty states share one implementation.
 * The home page had these and the full-screen chat did not, which on a phone
 * was the difference between a page that offers you something and six hundred
 * pixels of white space above a text box. Copying the markup into the second
 * place would have made the two drift within a release; the first thing either
 * of them shows a new visitor is not a good candidate for two versions.
 *
 * It matters most on mobile and for the least confident reader, which are the
 * same person. Typing the first message is the highest-friction act in the
 * product — a blank box in a language you cannot write is an invitation to
 * leave — and a tappable line removes it entirely.
 */
export function Examples({
  t,
  dialect,
  onPick,
  compact = false,
}: {
  t: Dictionary["chat"];
  dialect: { tag: string; showcase?: string };
  onPick: (s: string) => void;
  /**
   * One column. The grid breaks to two at the VIEWPORT's `sm`, which is right
   * in a page and wrong in the dock's 26rem card on a laptop — there it would
   * squeeze two cards into a panel meant for one.
   */
  compact?: boolean;
}) {
  // Understand first, then say — the same order the product argues, and the
  // reason the compose example is last rather than third. Interleaved, the one
  // card without a dialect line read as a gap in the row instead of as the
  // other half of what Heidi does.
  const entries = [
    ...(dialect.showcase ? [{ kind: "dialect" as const, text: dialect.showcase }] : []),
    ...t.examples,
  ].sort((a, b) => Number(a.kind === "compose") - Number(b.kind === "compose"));

  /**
   * Near a holiday, the first thing offered is to write to someone
   * (`occasions.ts`). Read from the reader's own clock after mount, so the
   * server's render and the client's cannot disagree at midnight. (The id is
   * a string, so the snapshot is stable between renders.)
   */
  const occasion = useSyncExternalStore<Occasion | null>(never, occasionToday, () => null);
  const name = occasion ? t.occasion.names[occasion] : "";

  return (
    <div className="mt-4" data-fc-avoid>
      {occasion ? (
        <button
          type="button"
          onClick={() => onPick(t.occasion.prompt.replace("{name}", name))}
          className="group mb-4 flex w-full flex-col gap-1 rounded-control border border-accent bg-surface-raised p-3 text-left transition-colors hover:bg-surface-page"
        >
          <span className="font-heading text-base font-semibold leading-snug tracking-display text-fg-primary">
            {t.occasion.title.replace("{name}", name)}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-caption uppercase tracking-caps text-fg-muted group-hover:text-accent">
            {t.exampleCompose}
            <span aria-hidden="true">&rarr;</span>
          </span>
        </button>
      ) : null}
      <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.suggestionsTitle}</h2>
      <ul className={`mt-2 grid gap-2 ${compact ? "" : "sm:grid-cols-2"}`}>
        {entries.map((ex) => (
          <li key={ex.text}>
            <button
              type="button"
              onClick={() => onPick(ex.text)}
              className={`group flex h-full w-full flex-col justify-between gap-2 rounded-control border border-border-subtle p-3 text-left transition-colors hover:border-accent ${
                ex.kind === "compose" ? "bg-surface-raised" : "bg-surface-page"
              }`}
            >
              <span
                // A dialect line is quoted in the variety's own language so it
                // is read — by a person and by a screen reader — as Zurich
                // German rather than as German with odd spelling.
                {...(ex.kind === "dialect" ? { lang: dialect.tag } : {})}
                className={
                  ex.kind === "dialect"
                    ? "font-heading text-base font-semibold leading-snug tracking-display text-dialect"
                    : "text-sm leading-relaxed text-fg-secondary"
                }
              >
                {ex.kind === "dialect" ? `«${ex.text}»` : ex.text}
              </span>
              <span className="flex items-center gap-1.5 font-mono text-caption uppercase tracking-caps text-fg-muted group-hover:text-accent">
                {ex.kind === "dialect" ? t.exampleUnderstand : t.exampleCompose}
                <span aria-hidden="true">&rarr;</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
