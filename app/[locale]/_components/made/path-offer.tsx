"use client";

import Link from "next/link";
import { handOver } from "@/lib/browser/handed-over";
import { offersPath } from "@/lib/domain/made/offer";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";

/**
 * Somebody pasted their work into the chat: one line above the box offers to
 * make their path from it, and one press goes there with the text, where the
 * planning has begun (`profile/path-maker.tsx`).
 */
export function PathOffer({ text, t, locale }: { text: string; t: Pick<Dictionary["learningPath"]["made"], "offer" | "offerGo">; locale: Locale }) {
  if (!offersPath(text)) return null;
  return (
    <div className="mb-2 flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-control border border-border-strong bg-surface-card px-4 py-2" data-path-offer>
      <p className="m-0 min-w-0 text-sm leading-relaxed text-fg-primary">{t.offer}</p>
      <Link href={`${href(locale, "practice/path")}#choose`} onClick={() => handOver(text)} className="inline-flex min-h-11 items-center text-sm font-semibold text-fg-primary underline underline-offset-4" data-path-offer-go>
        {t.offerGo}
      </Link>
    </div>
  );
}
