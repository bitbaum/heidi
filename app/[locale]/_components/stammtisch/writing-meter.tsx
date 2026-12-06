"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { SITE_TIME_ZONE } from "@/lib/config/site";
import { fill } from "@/lib/i18n/fill";
import { writingNudge, type WritingMeter as Meter } from "@/lib/domain/exchange/writing-meter";

type Words = Dictionary["stammtisch"]["assist"];

const PLAN = { plus: "Plus", max: "Max" } as const;

/**
 * The writing-help meter, read once when the box appears: what is left
 * today, of how many. It asks no model and takes no unit (GET on the assist
 * route). A tap on a writing button hands its own answer in (`set`), so the
 * number is right after each use without asking again.
 */
export function useWritingMeter(): { meter: Meter | null; set: (left: number, cap?: number) => void } {
  const [meter, setMeter] = useState<Meter | null>(null);
  useEffect(() => {
    let stopped = false;
    fetch("/api/stammtisch/assist", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((got: Meter | null) => {
        if (!stopped && got && typeof got.left === "number") setMeter(got);
      })
      .catch(() => undefined);
    return () => {
      stopped = true;
    };
  }, []);
  const set = useCallback((left: number, cap?: number) => setMeter((before) => (before ? { ...before, left, cap: cap ?? before.cap } : before)), []);
  return { meter, set };
}

/** When the count starts again, as a 24-hour clock time where the site lives: the count is per UTC day, the reader is not. */
export function resetTime(resetsAt: number): string {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: SITE_TIME_ZONE }).format(new Date(resetsAt));
}

/**
 * The pill under the box: «Writing help: 14 of 20 left today». Always there,
 * quiet, no countdown. At five or fewer it adds one link to the plans; at
 * none it says when the count starts again. A line and a link: never a
 * dialog, and nothing here stops a message from being sent.
 */
export function WritingMeter({ t, meter, plansHref }: { t: Words; meter: Meter | null; plansHref: string }) {
  if (!meter) return null;
  const nudge = writingNudge(meter.left);
  return (
    <p className="mb-0 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted" data-writing-meter data-nudge={nudge}>
      <span className="inline-flex min-h-6 items-center rounded-full border border-border-subtle px-2.5">
        {nudge === "spent" ? fill(t.spentUntil, { time: resetTime(meter.resetsAt) }) : fill(t.meter, { left: String(meter.left), cap: String(meter.cap) })}
      </span>
      {nudge === "low" && meter.upgrade && (
        <Link href={plansHref} className="inline-flex min-h-11 items-center font-medium text-link underline underline-offset-4 hover:text-accent" data-writing-more>
          {fill(t.more, { plan: PLAN[meter.upgrade] })}
        </Link>
      )}
    </p>
  );
}

/** At none left the two writing buttons give way to this one: where there is more. Null for Max, which has no plan above it. */
export function SeePlan({ t, meter, plansHref, className }: { t: Words; meter: Meter; plansHref: string; className: string }) {
  if (!meter.upgrade) return null;
  return (
    <Link href={plansHref} className={className} data-writing-see>
      {fill(t.see, { plan: PLAN[meter.upgrade] })}
    </Link>
  );
}
