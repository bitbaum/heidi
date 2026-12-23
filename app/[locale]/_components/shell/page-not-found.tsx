"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { signInPath } from "@/lib/auth/paths";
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
 *
 * SOME PAGES EXIST ONLY FOR THEIR OWNER, and to everybody else they are this
 * screen (`manage/frame.tsx`), which must not say so. The owner followed a
 * link to one signed out, read «this page does not exist», and took it for
 * not deployed (2026-12-23). So EVERY 404 offers somebody signed out the way
 * to sign in and come back, and tells somebody signed in which account they
 * are on. It is the same for a typo, so it gives nothing away.
 */
type Who = { signedIn: false } | { signedIn: true; email: string | null };

function useWho(): Who | null {
  const [who, setWho] = useState<Who | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/auth/get-session", { headers: { accept: "application/json" } })
      .then(async (r) => (r.ok ? ((await r.json()) as { user?: { email?: string | null } } | null) : undefined))
      // Without accounts on this server there is nothing to offer.
      .then((s) => live && s !== undefined && setWho(s?.user ? { signedIn: true, email: s.user.email ?? null } : { signedIn: false }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  return who;
}

export function PageNotFound() {
  const t = useShellWords();
  const who = useWho();
  const path = usePathname();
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
        {who && !who.signedIn && (
          <p className="mt-8 max-w-measure text-fg-secondary" data-not-found-sign-in>
            {t.notFoundYours}{" "}
            <Link href={signInPath(path ?? href(locale, ""))} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
              {t.signIn}
            </Link>
          </p>
        )}
        {who?.signedIn && who.email && (
          <p className="mt-8 max-w-measure break-words text-fg-secondary" data-not-found-account>
            {t.signedInAs} {who.email}
          </p>
        )}
      </div>
    </Shell>
  );
}
