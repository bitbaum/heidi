"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { warmupStore } from "@/lib/browser/warmup-store";
import { streakStore } from "@/lib/browser/streak-store";

/**
 * The door to the warm-up, where a newcomer already is.
 *
 * `card` (dashboard) and `line` (practice): only until it has been done. A
 * standing invitation to something you finished is clutter. They wait for
 * storage before rendering anything, so somebody who already did it never
 * sees the card flash and vanish.
 *
 * The card is for a newcomer, who has nothing else to press. Someone who has
 * already practised has «Practise now» in today's panel just below, and a
 * second dark button above it made two first actions on one screen — so for
 * them the card becomes the quiet line, same words, one link.
 *
 * Never a gate: every page works without it, and nothing asks twice.
 */
export function WarmupInvite({
  t,
  locale,
  variant,
}: {
  t: Dictionary["warmup"];
  locale: Locale;
  variant: "card" | "line";
}) {
  const ready = useStorageReady();
  const done = useBrowserStore(warmupStore) !== null;
  const practised = (useBrowserStore(streakStore)?.best ?? 0) > 0;
  const to = href(locale, "warmup");

  if (!ready || done) return null;

  // On the practice page the same invitation would sit above the very button
  // a practising learner came to press.
  if (variant === "line" && practised) return null;

  if (variant === "line" || practised) {
    return (
      <p className={`${variant === "line" ? "mb-6 " : ""}flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-subtle pt-5 text-base text-fg-secondary`}>
        <span>
          <span className="font-medium text-fg-primary">{t.inviteTitle}</span> {t.inviteBody}
        </span>
        {/* A 44px target, not the 51×20 of its words (QA, 12 Nov, /en/practice). */}
        <Link href={to} className="inline-flex min-h-11 min-w-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {t.inviteCta} →
        </Link>
      </p>
    );
  }

  return (
    <section className="flex flex-col gap-4 rounded-control border border-accent bg-surface-raised p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="min-w-0">
        <h2 className="font-heading text-xl font-semibold tracking-display text-fg-primary">{t.inviteTitle}</h2>
        <p className="mt-1 text-base leading-relaxed text-fg-secondary">{t.inviteBody}</p>
      </div>
      <Link
        href={to}
        className="inline-flex min-h-11 shrink-0 items-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90"
      >
        {t.inviteCta} →
      </Link>
    </section>
  );
}
