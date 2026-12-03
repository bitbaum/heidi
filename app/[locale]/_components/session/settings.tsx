"use client";

import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { ModalSheet } from "../shared/modal-sheet";
import { moveOnStore } from "@/lib/browser/move-on-store";
import { useBrowserStore } from "@/lib/browser/store";
import { DEFAULT_MOVE_ON, type MoveOn } from "@/lib/domain/practice/move-on";

/**
 * What this sitting is — "Im Spital · Gemischt" — and its choices, behind one
 * small button at the end of the session bar.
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
  /** The sitting in a few words: the button's name, and the first line of the sheet. */
  label: string;
  /** What else this could be about, with the current one marked. Hidden when there is no choice. */
  scopes: ReadonlyArray<{ label: string; href: string; current: boolean }>;
  t: Dictionary["session"];
  /** How and whether it is a test: the practice chooser, pointed at this screen. Absent in a situation run. */
  children?: React.ReactNode;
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
        data-session-adjust
        className="grid size-11 place-items-center rounded-control text-fg-secondary transition-colors hover:bg-surface-raised hover:text-fg-primary"
      >
        <SlidersIcon />
      </button>

      {open && (
        <ModalSheet title={t.adjustTitle} closeLabel={t.finish} onClose={() => setOpen(false)}>
          <div data-session-settings>
            {/* What this sitting is, said where its choices are. */}
            <p className="mb-6 font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">{label}</p>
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

            <MoveOnSetting t={t.moveOn} />
          </div>
        </ModalSheet>
      )}
    </>
  );
}

/**
 * «Von selbst weiter: An | Aus» — whether a right answer moves on by itself
 * (`useMoveOn`, exercises/chrome.tsx). Remembered on this device
 * (`moveOnStore`), for every sitting and run; holding one answer with a
 * touch does not need this, turning the beat off for good does.
 */
function MoveOnSetting({ t }: { t: Dictionary["session"]["moveOn"] }) {
  const value = useBrowserStore(moveOnStore) ?? DEFAULT_MOVE_ON;
  const options: { value: MoveOn; label: string }[] = [
    { value: "on", label: t.on },
    { value: "off", label: t.off },
  ];
  return (
    <div className="mt-6" data-move-on-setting={value}>
      <h3 id="move-on-title" className="font-mono text-caption uppercase tracking-caps text-fg-muted">
        {t.title}
      </h3>
      <div role="group" aria-labelledby="move-on-title" className="mt-2 inline-flex rounded-control border border-border-subtle p-0.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => moveOnStore.write(option.value)}
            className={`min-h-11 min-w-16 rounded-control px-4 text-sm font-medium ${value === option.value ? "bg-action text-on-action" : "text-fg-secondary hover:text-fg-primary"}`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="mb-0 mt-2 max-w-measure text-sm leading-relaxed text-fg-muted">{t.hint}</p>
    </div>
  );
}

function SlidersIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" strokeLinecap="round" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}
