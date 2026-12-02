"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { Shell } from "./page-shell";
import { useShellWords } from "./shell-words";

/**
 * The 404 inside the site, in the reader's language.
 *
 * `not-found.tsx` is handed no params, so it cannot know the locale; it used
 * to answer in German, the default, under whatever chrome the reader had
 * chosen. Its words come from the layout (`useShellWords`), which does know,
 * and the way home from the URL's own locale segment, the way `error.tsx`
 * finds it.
 */
export function PageNotFound() {
  const t = useShellWords();
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale && isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  if (!t) return null;
  return (
    <Shell>
      <div data-page-not-found className="py-20 sm:py-28">
        <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">404</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold leading-tight tracking-display text-fg-primary sm:text-5xl">
          {t.notFoundTitle}
        </h1>
        <p className="mt-4 max-w-measure text-lg leading-relaxed text-fg-secondary">{t.notFoundBody}</p>
        <Link
          href={href(locale, "")}
          className="mt-8 inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90"
        >
          {t.backHome}
        </Link>
      </div>
    </Shell>
  );
}
