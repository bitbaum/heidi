"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { signInToKeep, signUpToKeep } from "./guest";
import { isCrowdedSentence, type ChatCapKind } from "./chat-cap-kind";

/**
 * A turn the free allowance did not answer: a guest's answers used up, the
 * day's questions used up, the free side resting until tomorrow. These are
 * NORMAL STATES, not errors, and were drawn as one (a red box, «Retry» that
 * cannot help): a calm card with the one way on, the same card the reading
 * and the speaking check show at their cap (`teaser/cap-notice.tsx`).
 *
 *   guest   a free account, which keeps this conversation (`signUpToKeep`)
 *   limit   the plans: a pass gives more today
 *   plan    a paid plan's own day is used up: tomorrow, and nothing to sell to somebody who already pays
 *   paused  nothing to buy is pushed: the person did nothing wrong
 *   crowded every free model is taken for now: the same situation as a guided run (`scene`), or practice;
 *           neither needs a model; and a key of one's own
 */
export function ChatCap({ kind, t, locale, scene = null, said }: { kind: ChatCapKind; t: Dictionary["chat"]; locale: Locale; scene?: string | null; /** The crowded sentence as the turn said it, with its time. */ said?: string }) {
  const main = "inline-flex min-h-11 items-center rounded-control bg-action px-4 text-sm font-medium text-on-action no-underline";
  const quiet = "inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent";
  const sentence = kind === "guest" ? t.guest.limit : kind === "limit" ? t.dailyLimit : kind === "crowded" && said && isCrowdedSentence(said, t.caps) ? said : t.caps[kind];
  return (
    <div data-chat-cap={kind} role="status" className="mt-1 rounded-control border border-border-strong bg-surface-raised p-4">
      <p className="m-0 max-w-measure text-sm leading-relaxed text-fg-secondary">{sentence}</p>
      {kind !== "paused" && kind !== "plan" && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {kind === "guest" ? (
            <>
              <Link href={signUpToKeep(locale)} data-guest-sign-up className={main}>
                {t.guest.signUp}
              </Link>
              <Link href={signInToKeep(locale)} className={quiet}>
                {t.guest.signIn}
              </Link>
            </>
          ) : kind === "crowded" ? (
            <>
              <Link href={scene ? href(locale, `situations/${scene}/run`) : href(locale, "practice")} data-chat-crowded-way={scene ? "run" : "practice"} className={main}>
                {scene ? t.caps.crowdedRun : t.caps.crowdedPractice}
              </Link>
              {/* The pass puts its own models first (`chainFor`): the one way past a crowded free side that is not waiting. */}
              <Link href={href(locale, "plans")} data-chat-upgrade className={quiet}>
                {t.getPass}
              </Link>
              <Link href={`${href(locale, "settings")}#model`} className={quiet}>
                {t.caps.crowdedKey}
              </Link>
            </>
          ) : (
            <Link href={href(locale, "plans")} data-chat-upgrade className={main}>
              {t.getPass}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
