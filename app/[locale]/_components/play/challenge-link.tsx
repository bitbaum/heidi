"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";

/**
 * «Challenge somebody», at the end of a sitting: the same questions' subject,
 * as a challenge of ten. A sitting on a situation challenges on that
 * situation; any other sitting on everything (`play/subject.ts` says why).
 */
const QUIET = "inline-flex min-h-11 items-center self-start text-base text-link underline underline-offset-4 hover:text-accent";

export function ChallengeLink({ locale, label, className }: { locale: Locale; label: string; /** The button's look where it is the screen's one filled button (the end of a sitting). */ className?: string }) {
  const scene = useSearchParams().get("scene");
  const query = scene ? `?scene=${encodeURIComponent(scene)}` : "";
  return (
    <Link href={`${href(locale, "play/new")}${query}`} className={className ?? QUIET} data-challenge-link>
      {label}{className ? "" : " →"}
    </Link>
  );
}
