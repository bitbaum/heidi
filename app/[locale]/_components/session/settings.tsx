"use client";

import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { ModalSheet } from "../shared/modal-sheet";

/**
 * What this sitting is — "Im Spital · Gemischt" — and, behind it, the choices.
 *
 * AFTER STARTING, NOT BEFORE. Every way into practice opens the first question
 * directly, because a choice asked before anything happens is a decision the
 * learner has to make to find out whether they wanted to make it. The choices
 * still exist, one tap away from where the learner already is: what to
 * practise (this scene, or everything), how (tap, write, cards) and whether it
 * is a test. Each is a link that replaces the sitting, so closing still goes
 * back to the page the learner came from.
 *
 * The sheet is a real modal (`modal-sheet.tsx`): focus stays in it, Escape
 * closes it, and the chip gets focus back.
 */
export function SessionSettings({
  label,
  scopes,
  t,
  children,
}: {
  /** The sitting in a few words, on the chip. */
  label: string;
  /** What else this could be about, with the current one marked. Hidden when there is no choice. */
  scopes: ReadonlyArray<{ label: string; href: string; current: boolean }>;
  t: Dictionary["session"];
  /** How and whether it is a test: the practice chooser, pointed at this screen. */
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* `aria-haspopup="dialog"`: what opens is a modal sheet that takes
          focus, not a disclosure that unfolds a region beside the chip. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${t.adjust}: ${label}`}
        className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-border-subtle px-3 text-sm text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary"
      >
        <span className="min-w-0 truncate">{label}</span>
        <SlidersIcon />
      </button>

      {open && (
        <ModalSheet title={t.adjustTitle} closeLabel={t.finish} onClose={() => setOpen(false)}>
          <div data-session-settings>
            {scopes.length > 1 && (
              <div className="mb-6">
                <h3 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.what}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {scopes.map((scope) => (
                    <Link
                      key={scope.href}
                      href={scope.href}
                      replace
                      aria-current={scope.current ? "page" : undefined}
                      className="choice min-w-0 flex-1 basis-[calc(50%-0.25rem)] px-4 py-3 text-left font-heading text-base font-semibold tracking-display sm:flex-none sm:basis-auto"
                    >
                      {scope.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {children}
          </div>
        </ModalSheet>
      )}
    </>
  );
}

function SlidersIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" strokeLinecap="round" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}
