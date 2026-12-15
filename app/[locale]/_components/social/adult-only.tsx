"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { useChildProfile } from "./use-child";

/**
 * Around every adult social surface (X01, `lib/domain/social/child.ts`): on a
 * child's profile the page is not shown, only that it is closed and the way
 * back. The server's adult gate stays the real lock; this keeps a child from
 * being shown the door at all.
 */
export function AdultOnly({ locale, t, children }: { locale: Locale; t: Dictionary["social"]; children: React.ReactNode }) {
  const child = useChildProfile();
  if (!child) return <>{children}</>;
  return (
    <div className="mx-auto max-w-measure px-4 py-16" data-child-closed>
      <p className="text-base leading-relaxed text-fg-primary">{t.childClosed}</p>
      <Link href={href(locale, "")} className="mt-4 inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90">
        {t.home}
      </Link>
    </div>
  );
}

/** A piece of a page that leads to an adult social surface: not rendered on a child's profile. */
export function HideForChild({ children }: { children: React.ReactNode }) {
  return useChildProfile() ? null : <>{children}</>;
}
