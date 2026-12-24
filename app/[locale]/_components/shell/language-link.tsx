"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { LANGUAGE_ROUTE } from "@/lib/domain/preferences/language";
import { isLocale, type Locale } from "@/lib/i18n/locales";

/**
 * A link to the site in another language that also tells the account, so a
 * signed-in learner's choice follows them to the next device they sign in on
 * (see `lib/domain/preferences/language.ts`).
 *
 * Still a plain link underneath: crawlable, works without JavaScript, opens
 * in a new tab. The save is fire-and-forget with `keepalive`, because the
 * navigation it rides along with must never wait on it, and a failed save
 * costs one device a language, not the click.
 *
 * `keepPage` points the link at the page being read, in the other language,
 * rather than at that language's home: the footer list is the only language
 * control a phone has, and sending people to the start page from the About
 * page is why they stop using it. The header switcher does the same.
 *
 * It does not ask whether anyone is signed in. Knowing that here would mean
 * reading the session while rendering every page, and a second session read
 * in one render can spend OrangeCat's single-use refresh token twice. The
 * route answers a signed-out click with 204 and stores nothing.
 */
export function LanguageLink({
  language,
  keepPage,
  onClick,
  ...props
}: ComponentProps<typeof Link> & { language: Locale; keepPage?: boolean }) {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  const rest = (parts.length > 0 && isLocale(parts[0]) ? parts.slice(1) : parts).join("/");
  return (
    <Link
      {...props}
      href={keepPage ? (rest ? `/${language}/${rest}` : `/${language}`) : props.href}
      onClick={(event) => {
        onClick?.(event);
        rememberLanguage(language);
      }}
    />
  );
}

/** Tells the account which language was chosen: the save every language link makes (the header's too, `onLocaleChoose`). */
export function rememberLanguage(language: string): void {
  void fetch(LANGUAGE_ROUTE, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ locale: language }),
    keepalive: true,
  }).catch(() => {});
}
