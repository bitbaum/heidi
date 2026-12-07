"use client";

import { useMemo, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { findLangs, langLabel, type LangEntry } from "@/lib/domain/exchange/lang-search";
import { ModalSheet } from "../../shared/modal-sheet";
import { TextField } from "../../shared/text-field";

/**
 * Pick one language: a sheet (the whole width on a phone, above the dock)
 * with the list in its own order and a search box that finds a language by
 * its name in the reader's language, by its own name in its own script, or
 * by its code (`lang-search.ts`). One tap picks one and closes the sheet.
 */
export function LangPicker({
  title,
  hint,
  entries,
  searchLabel,
  noneLabel,
  closeLabel,
  micT,
  locale,
  onPick,
  onClose,
}: {
  title: string;
  /** One line under the title: what this list is. */
  hint?: string;
  /** The languages that can be picked now, in the order they are shown. */
  entries: readonly LangEntry[];
  searchLabel: string;
  noneLabel: string;
  closeLabel: string;
  micT: Dictionary["chat"];
  locale: Locale;
  onPick: (code: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const found = useMemo(() => findLangs(entries, query), [entries, query]);
  return (
    <ModalSheet title={title} closeLabel={closeLabel} onClose={onClose}>
      <div className="flex min-w-0 flex-col gap-3" data-lang-picker>
        {hint && <p className="mb-0 text-sm leading-relaxed text-fg-secondary">{hint}</p>}
        <TextField multiline={false} value={query} onValueChange={setQuery} ariaLabel={searchLabel} placeholder={searchLabel} micT={micT} locale={locale} onSubmit={() => undefined} />
        {found.length === 0 ? (
          <p role="status" className="mb-0 text-fg-secondary">{noneLabel}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
            {found.map((entry) => {
              const label = langLabel(entry);
              return (
                <li key={entry.code} className="min-w-0">
                  <button type="button" className="flex min-h-12 w-full min-w-0 items-center gap-2 py-2 text-left text-base text-fg-primary hover:bg-surface-raised" onClick={() => onPick(entry.code)} data-lang={entry.code}>
                    <span className="min-w-0 flex-1 wrap-anywhere">
                      {/* `dir="auto"`: Arabic, Hebrew, Persian and Urdu read from the right, inside a line that does not. */}
                      {label.own && <bdi dir="auto" lang={entry.code} className="font-medium">{label.own}</bdi>}
                      {label.own && <span aria-hidden="true"> · </span>}
                      <span className={label.own ? "text-fg-secondary" : "font-medium"}>{label.name}</span>
                    </span>
                    <span className="shrink-0 font-mono text-caption uppercase text-fg-muted">{entry.code}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </ModalSheet>
  );
}
