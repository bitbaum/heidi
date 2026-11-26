"use client";

import { useCallback, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { useDismiss } from "../shared/use-dismiss";
import { LanguageLink } from "./language-link";
import {
  GROUP_ORDER,
  LOCALE_NAMES,
  LOCALE_SHORT,
  isLocale,
  localesInGroup,
  type Locale,
  type LocaleGroup,
} from "@/lib/i18n/locales";

/**
 * One button that opens a grouped menu, not six abbreviations in a row.
 *
 * Six inline codes is not a choice, it is a wall, and it reads as noise next
 * to the navigation. It also flattens a real distinction: four of these are
 * the national languages of the country the product is about; two are here
 * because many of the people with this problem arrived speaking them.
 *
 * Still links underneath, so every language stays crawlable, works with
 * JavaScript off (the menu is simply always rendered then), and can be opened
 * in a new tab.
 */
export function LanguageSwitcher({
  current,
  label,
  groupLabels,
  footer,
}: {
  current: Locale;
  label: string;
  groupLabels: Record<LocaleGroup, string>;
  /** Shown under the languages — the appearance choice, in the header. */
  footer?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useId();
  const pathname = usePathname();

  // The path below the locale, so switching keeps you on the page you are
  // reading. Sending everyone to the home page is why people stop using these.
  const rest = (() => {
    const parts = pathname.split("/").filter(Boolean);
    return parts.length > 0 && isLocale(parts[0]) ? parts.slice(1).join("/") : parts.join("/");
  })();

  /**
   * Escape used to close this and leave focus nowhere — the panel unmounted
   * from under it and the next Tab restarted the page at the skip link. The
   * shared hook is the version that returns focus to the trigger.
   */
  const dismiss = useCallback(() => setOpen(false), []);
  useDismiss({ open, onDismiss: dismiss, containerRef: root, focusRef: button });

  return (
    /* Unpositioned, like the account menu's wrapper: the panel hangs from the
       header's control row, whose right edge is the page gutter. Anchored to
       this button it ran 45px off the left of a 320px screen the day the
       button stopped being the last control in the row. */
    <div ref={root}>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        aria-haspopup="true"
        aria-label={label}
        /* No box: a plain glyph and the code. The colour emoji that stood
           here was the one blue thing in a black-and-white bar. */
        className="inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-fg-secondary transition-colors hover:text-fg-primary"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
        <span className="font-mono text-caption uppercase tracking-caps">{LOCALE_SHORT[current]}</span>
      </button>

      {open && (
        <div
          id={panel}
          className="absolute right-0 top-full z-40 mt-1 w-64 overflow-hidden rounded-control border border-border-subtle bg-surface-card shadow-lift"
        >
          {GROUP_ORDER.map((group) => (
            <div key={group} className="border-b border-border-subtle last:border-b-0">
              <p className="px-3 pb-1 pt-3 font-mono text-caption uppercase tracking-caps text-fg-muted">
                {groupLabels[group]}
              </p>
              <ul>
                {localesInGroup(group).map((locale) => {
                  const active = locale === current;
                  return (
                    <li key={locale}>
                      <LanguageLink
                        language={locale}
                        href={rest ? `/${locale}/${rest}` : `/${locale}`}
                        hrefLang={locale}
                        aria-current={active ? "true" : undefined}
                        onClick={() => setOpen(false)}
                        className={`flex min-h-11 items-center justify-between gap-3 px-3 transition-colors ${
                          active
                            ? "bg-surface-sunk font-medium text-fg-primary"
                            : "text-fg-secondary hover:bg-surface-sunk hover:text-fg-primary"
                        }`}
                      >
                        <span className="text-sm">{LOCALE_NAMES[locale]}</span>
                        <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">
                          {LOCALE_SHORT[locale]}
                        </span>
                      </LanguageLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {footer && <div className="border-t border-border-subtle px-3 py-3">{footer}</div>}
        </div>
      )}
    </div>
  );
}
