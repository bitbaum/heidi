"use client";

import type { Dictionary } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n/dates";
import type { Locale } from "@/lib/i18n/locales";

/**
 * The offer to keep what was written in this browser before signing in.
 *
 * Offered, never automatic. This product's privacy section says a person's
 * chats are among the most private things they own, and the first act of a
 * new account should not be to quietly upload what was device-local a second
 * ago.
 */
export function AdoptPrompt({
  t,
  wrote,
  when,
  locale,
  onKeep,
  onDiscard,
}: {
  t: Dictionary["chat"]["full"];
  /** The learner's own first line, so the offer names what it is about. */
  wrote: string;
  /** When it was last written, ISO. Empty for a draft stored before the field. */
  when: string;
  locale: Locale;
  onKeep: () => void;
  onDiscard: () => void;
}) {
  // Nothing at all rather than "Invalid Date" for an unparseable stamp.
  const day = when ? formatDate(when, locale, "numeric") : "";

  return (
    <div className="border-b border-border-subtle bg-surface-raised px-4 py-3">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-fg-primary">{t.adoptTitle}</p>
          <p className="max-w-measure text-sm leading-relaxed text-fg-secondary">{t.adoptBody}</p>
          {/* Two lines: enough to recognise, never enough to take over the screen. */}
          <p className="mt-2 line-clamp-2 max-w-measure wrap-anywhere text-sm italic leading-snug text-fg-muted">
            «{wrote.trim()}»
            {day && <span className="not-italic"> · {day}</span>}
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={onKeep}
            className="min-h-11 rounded-control bg-action px-3 py-1.5 text-sm font-medium text-on-action"
          >
            {t.adoptKeep}
          </button>
          <button type="button" onClick={onDiscard} className="min-h-11 text-sm text-fg-muted hover:text-fg-primary">
            {t.adoptDiscard}
          </button>
        </div>
      </div>
    </div>
  );
}
