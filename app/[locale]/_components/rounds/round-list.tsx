"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { roundChoices } from "@/lib/domain/speaking/round-view";
import type { Round } from "@/lib/domain/speaking/types";
import { apiErrorMessage } from "@/lib/http/api-error";
import { intlDate } from "@/lib/i18n/dates";
import { OpenRound } from "./round-open";

type T = Dictionary["speaking"];

/**
 * What is coming up, and a way to open one.
 *
 * The list is rendered on the SERVER and passed in, like `group-list`: a
 * signed-in visitor should not watch an empty box while a round trip finishes
 * for data the server already had the session to query. `router.refresh()`
 * after a write re-runs the server component rather than this file keeping a
 * second copy of the list in sync by hand.
 *
 * Dates are formatted in the round's OWN zone and say so. A round held at
 * 19:00 in Zurich shown as 18:00 to somebody whose laptop is on London time is
 * not wrong, but it is the wrong thing to be right about: everybody in the
 * room will say "seven".
 */
export function RoundList({
  t,
  micT,
  locale,
  signedIn,
  actorId,
  rounds,
  topics,
}: {
  t: T;
  /** The microphone's words on the title field. */
  micT: Dictionary["chat"];
  locale: Locale;
  signedIn: boolean;
  /**
   * Who is looking, so the host sees the controls only a host has.
   *
   * `round.mine` is about ATTENDING and is a different question — the host is
   * an attendee too, and conflating the two would offer "call it off" to
   * everybody who said they were coming.
   */
  actorId: string | null;
  rounds: Round[];
  /** To open a round straight from a proposal on the board. */
  topics: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);

  const act = useCallback(
    async (round: Round, next: "join" | "leave" | "cancel") => {
      if (busy) return;
      setBusy(round.id);
      setError(null);
      try {
        const res = await fetch(`/api/speaking/rounds/${round.id}`, {
          method: next === "join" ? "POST" : "DELETE",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(next === "cancel" ? { cancel: true } : {}),
        });
        if (!res.ok) {
          setError(apiErrorMessage(res.status, t));
          return;
        }
        router.refresh();
      } catch {
        setError(t.failed);
      } finally {
        setBusy(null);
      }
    },
    [busy, router, t],
  );

  return (
    <section aria-labelledby="rounds-heading">
      <h2 id="rounds-heading" className="font-heading text-section leading-tight tracking-display text-fg-primary">
        {t.roundsTitle}
      </h2>

      {/* «Open the first one» is addressed at somebody who can. Signed out,
          the line below already says what signing in is for, and an empty
          list followed by an instruction nobody here can follow read as a
          dead end. */}
      {rounds.length === 0 && signedIn && <p className="mt-3 font-mono text-sm text-fg-muted">{t.roundsEmpty}</p>}

      {rounds.length > 0 && (
        <ul className="mt-4 grid grid-cols-safe gap-px overflow-hidden rounded-control border border-border-subtle bg-border-subtle">
          {rounds.map((round) => (
            <li key={round.id} className="bg-surface-page p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="font-heading text-lg leading-tight tracking-display text-fg-primary">{round.title}</h3>
                <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">
                  {/* Computed on the server — see `Round.live`. */}
                  {round.live && <span className="text-accent">{t.live} · </span>}
                  {round.format === "webinar" ? t.webinar : t.circle}
                  {round.cadence !== "once" && ` · ${round.cadence === "weekly" ? t.weekly : t.fortnightly}`}
                </span>
              </div>

              <p className="mt-1 text-sm text-fg-secondary">
                <When locale={locale} round={round} />
                {" · "}
                {round.durationMinutes} {t.minutes}
              </p>

              <p className="mt-1 font-mono text-caption uppercase tracking-caps text-fg-muted">
                {t.hostedBy} {round.hostName} · {round.attending}/{round.capacity} {t.attending}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {round.meetingUrl ? (
                  <a
                    href={round.meetingUrl}
                    target="_blank"
                    // noopener AND noreferrer: the link is supplied by whoever
                    // opened the round, so the tab it opens is not ours to
                    // trust with `window.opener` or with a referrer.
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-semibold text-fg-primary"
                  >
                    {t.joinRoom}
                  </a>
                ) : (
                  <span className="text-sm text-fg-muted">{t.noRoom}</span>
                )}

                <RoundActions t={t} choices={roundChoices(round, { signedIn, actorId })} busy={busy === round.id} onAct={(next) => void act(round, next)} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}

      {signedIn ? (
        <OpenRound t={t} micT={micT} locale={locale} topics={topics} busy={opening} setBusy={setOpening} onDone={() => router.refresh()} />
      ) : (
        <p className="mt-4 max-w-measure text-base leading-relaxed text-fg-secondary">{t.signInFirst}</p>
      )}
    </section>
  );
}

/**
 * The next sitting, in the round's own zone.
 *
 * `timeZoneName: "short"` is not decoration — without it a time rendered in a
 * zone the reader is not in is a time they will get wrong by an hour and never
 * know why.
 */
function When({ locale, round }: { locale: Locale; round: Round }) {
  const label = useMemo(() => {
    try {
      return intlDate(locale, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: round.timeZone,
        timeZoneName: "short",
      }).format(new Date(round.startsAt));
    } catch {
      return round.startsAt;
    }
  }, [locale, round.startsAt, round.timeZone]);
  return <span>{label}</span>;
}

const QUIET_ACTION = "min-h-11 px-2 font-mono text-caption uppercase tracking-caps text-fg-muted disabled:opacity-50";

/** What this viewer can do with one round (`roundChoices`): join, leave, or, for the host, call it off. */
function RoundActions({
  t,
  choices,
  busy,
  onAct,
}: {
  t: T;
  choices: ReturnType<typeof roundChoices>;
  busy: boolean;
  onAct: (next: "join" | "leave" | "cancel") => void;
}) {
  return (
    <>
      {choices.join && (
        <button type="button" onClick={() => onAct("join")} disabled={busy} className="min-h-11 rounded-control bg-action px-4 text-sm font-semibold text-on-action disabled:opacity-50">
          {t.join}
        </button>
      )}
      {choices.full && <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.full}</span>}
      {choices.leave && (
        <button type="button" onClick={() => onAct("leave")} disabled={busy} className={QUIET_ACTION}>
          {t.leave}
        </button>
      )}
      {choices.cancel && (
        <button type="button" onClick={() => onAct("cancel")} disabled={busy} className={QUIET_ACTION}>
          {t.cancelRound}
        </button>
      )}
    </>
  );
}
