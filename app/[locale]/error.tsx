"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { reportClientError } from "@/lib/browser/session-monitor";
import { Shell } from "./_components/shell/page-shell";
import { useShellWords } from "./_components/shell/shell-words";

/**
 * A page that threw, inside the site.
 *
 * There was no error file anywhere under `app/`, so a page that failed to
 * render replaced the whole document with the framework's bare message: no
 * header, no way back, in English. This boundary sits inside the locale
 * layout (Next's `error` convention wraps the page, not the layout above it),
 * so the header, the footer and the chat stay where they are and the reader
 * gets a sentence in their language, one tap to try again, and the way home.
 *
 * WHAT IT DOES NOT SHOW is the error. In production a server error arrives as
 * a generic message with a digest; neither helps a learner. It is written to
 * the console, where the digest matches the server's log.
 *
 * The heading takes focus when the screen appears: the content the reader was
 * in is gone, and a screen reader would otherwise be left on nothing.
 */
export default function LocaleError({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useShellWords();
  const params = useParams<{ locale?: string }>();
  const locale = params.locale && isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    console.error("[heidi/page]", error);
    reportClientError(window.location.pathname, error);
    heading.current?.focus();
  }, [error]);

  if (!t) return null;
  return (
    <Shell>
      <div data-page-error className="py-20 sm:py-28">
        <h1
          ref={heading}
          tabIndex={-1}
          // No ring: the heading is focused by the page so a screen reader
          // starts here, it cannot be reached with Tab, and a box drawn round
          // it reads as a text field. Inline, because the site's own
          // `:focus-visible` rule outranks a utility class.
          style={{ outline: "none" }}
          className="font-heading text-3xl font-semibold leading-tight tracking-display text-fg-primary sm:text-5xl"
        >
          {t.failedTitle}
        </h1>
        <p className="mt-4 max-w-measure text-lg leading-relaxed text-fg-secondary">{t.failedBody}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex min-h-12 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90"
          >
            {t.retry}
          </button>
          <Link
            href={href(locale, "")}
            className="inline-flex min-h-12 items-center rounded-control border border-border-strong px-6 font-medium text-fg-primary hover:bg-surface-raised"
          >
            {t.backHome}
          </Link>
        </div>
      </div>
    </Shell>
  );
}
