"use client";

import { useEffect, useSyncExternalStore } from "react";
import "./globals.css";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { notFoundLocale } from "@/lib/i18n/not-found";
import { GLOBAL_ERROR_WORDS } from "@/lib/i18n/dictionaries/global-error";

const noSubscription = () => () => {};

/**
 * The last boundary: the locale layout itself threw, so `[locale]/error.tsx`
 * (which renders inside that layout) cannot. Without this file the reader got
 * the framework's bare English message and no way back.
 *
 * It replaces the whole document, so it brings its own `<html>` and `<body>`,
 * picks the language the way the global 404 does (path, then browser, then
 * German), and offers what `[locale]/error.tsx` offers: try again, or go home.
 * The error is written to the console only; the server's copy is already in
 * the owner's error list (`instrumentation.ts`).
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const locale = useSyncExternalStore(
    noSubscription,
    () => notFoundLocale(Object.keys(GLOBAL_ERROR_WORDS), window.location.pathname, navigator.languages ?? [navigator.language], DEFAULT_LOCALE),
    () => DEFAULT_LOCALE,
  );
  useEffect(() => {
    console.error("[heidi/global]", error);
  }, [error]);
  const t = GLOBAL_ERROR_WORDS[locale] ?? GLOBAL_ERROR_WORDS[DEFAULT_LOCALE]!;
  return (
    <html lang={locale}>
      <body>
        <main style={{ maxWidth: "36rem", margin: "0 auto", padding: "4rem 1.25rem" }}>
          <h1 className="font-heading text-3xl font-semibold leading-tight tracking-display text-fg-primary">{t.failedTitle}</h1>
          <p className="mt-4 text-lg leading-relaxed text-fg-secondary">{t.failedBody}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90"
            >
              {t.retry}
            </button>
            <a
              href={`/${locale}`}
              className="inline-flex min-h-11 items-center rounded-control border border-border px-6 font-medium text-fg-primary"
            >
              {t.backHome}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
