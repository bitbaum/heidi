"use client";

import { Shell } from "./page-shell";
import { useShellWords } from "./shell-words";

/**
 * While a page of this site is on its way.
 *
 * Shown inside the locale layout (Next's `loading` convention: a Suspense
 * boundary around the page), so the header and the footer are already there
 * and only the page's own space waits.
 *
 * WHY THERE IS NO `app/[locale]/loading.tsx`. It was added and measured, and
 * taken out again: a loading file starts the response before the page has
 * run, and the status code is sent with that start. With it at the segment's
 * root, `/de/grammar/nope`, `/de/situations/nope`, `/de/essays/nope` and
 * every other unknown address answered 200 instead of 404, and `/de/account`
 * and `/de/portal` answered 200 instead of their 307 to sign-in (nine of
 * twenty-two addresses probed; Next documents this under "Status codes" in
 * its `loading.js` reference). So each route that can only ever answer 200,
 * and has no route below it that can answer otherwise, re-exports this as
 * its own `loading.tsx`. A new route gets one the same way, after checking
 * that it and everything under it never calls `notFound()` or `redirect()`. Three quiet bars where a heading and a
 * lead will be, so the page does not jump when they arrive, and the word
 * itself for anyone who cannot see the bars.
 *
 * Still, not pulsing: nothing here moves, so there is nothing to switch off
 * for a reader who asked for less motion.
 */
export function PageLoading() {
  const t = useShellWords();
  return (
    <Shell>
      <div data-page-loading role="status" aria-live="polite" className="min-h-[60vh] py-12 sm:py-16">
        <span className="sr-only">{t?.loading ?? ""}</span>
        <div aria-hidden="true" className="grid max-w-measure gap-4">
          <div className="h-4 w-24 rounded-control bg-surface-raised" />
          <div className="h-10 w-4/5 rounded-control bg-surface-raised" />
          <div className="h-5 w-full rounded-control bg-surface-raised" />
          <div className="h-5 w-2/3 rounded-control bg-surface-raised" />
        </div>
      </div>
    </Shell>
  );
}
