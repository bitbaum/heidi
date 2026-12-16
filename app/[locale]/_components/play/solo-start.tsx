"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { useBrowserStore } from "@/lib/browser/store";
import { PRIMARY } from "../exercises/actions";
import { profileStore } from "../profile/profile-store";
import { refusal } from "./api";
import { makeChallenge } from "./made";

/** Shown as topic chips when the learner chose no interests: the topics most people have a word for. */
const FIRST_TOPICS = ["sport", "food", "work", "family"];

/** Make a solo round on a subject and open it at its first question. */
function useSolo(t: Dictionary["play"], locale: Locale) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function go(subject: string) {
    setBusy(subject);
    setError(null);
    const sent = await makeChallenge(subject, "read", true);
    if (sent.ok) return router.push(`${href(locale, `play/c/${sent.body.id}`)}?solo=1`);
    setBusy(null);
    setError(refusal(t, sent.code));
  }
  return { busy, error, go };
}

function Failure({ error }: { error: string | null }) {
  return error ? (
    <p role="alert" className="mb-0 text-sm text-incorrect-ink">
      {error}
    </p>
  ) : null;
}

/**
 * «Play now»: one tap to the first question.
 *
 * A solo round IS a challenge nobody was sent yet: ten fixed questions, marked
 * on the server, every wrong answer explained, «I don't agree» under it. Made
 * here and opened at once with `?solo=1`, which skips the name and plays
 * privately (`challenge-play.tsx`). At the end the same link can be sent on,
 * so a round played alone becomes a challenge with one more tap.
 */
export function SoloStart({ t, locale, subject = "all", label }: { t: Dictionary["play"]; locale: Locale; subject?: string; label?: string }) {
  const { busy, error, go } = useSolo(t, locale);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <button type="button" onClick={() => go(subject)} disabled={busy !== null} aria-busy={busy !== null} className={`${PRIMARY} self-start`} data-play-solo={subject}>
        {label ?? t.front.soloStart}
      </button>
      <Failure error={error} />
    </div>
  );
}

/**
 * The same, on a topic (I05): the learner's own interests from the profile
 * (`profileStore`), those this course has a round's worth of questions on;
 * with none chosen, a few common ones. One tap each, straight to the first
 * question.
 */
export function SoloTopics({ t, locale, topics }: { t: Dictionary["play"]; locale: Locale; topics: readonly { id: string; label: string }[] }) {
  const { busy, error, go } = useSolo(t, locale);
  const chosen = useBrowserStore(profileStore)?.interests ?? [];
  const mine = topics.filter((topic) => (chosen as readonly string[]).includes(topic.id));
  const shown = (mine.length > 0 ? mine : topics.filter((topic) => FIRST_TOPICS.includes(topic.id))).slice(0, 5);
  if (shown.length === 0) return null;
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-play-topics>
      <p className="mb-0 text-sm text-fg-secondary">{t.front.soloTopics}</p>
      {/* One row that scrolls sideways: the topics must not push the other ways to play off the first screen. */}
      <ul className="m-0 flex list-none gap-2 overflow-x-auto p-0 pb-1">
        {shown.map((topic) => (
          <li key={topic.id} className="shrink-0">
            <button
              type="button"
              onClick={() => go(`topic:${topic.id}`)}
              disabled={busy !== null}
              aria-busy={busy === `topic:${topic.id}`}
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-border-strong px-4 text-base font-medium text-fg-primary hover:bg-surface-raised"
              data-play-solo={`topic:${topic.id}`}
            >
              {topic.label}
            </button>
          </li>
        ))}
      </ul>
      <Failure error={error} />
    </div>
  );
}
