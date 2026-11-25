"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import { INTEREST_TO_SCHEDULE, MAX_PITCH_LENGTH, MAX_TITLE_LENGTH, type Topic } from "@/lib/domain/speaking/types";
import { DisclosureForm, LABEL } from "../shared/disclosure-form";
import { apiErrorMessage } from "@/lib/http/api-error";
import { TextField } from "../shared/text-field";
import type { Locale } from "@/lib/i18n/locales";

type T = Dictionary["speaking"];

/**
 * What people want to talk about.
 *
 * Readable signed out on purpose — the board is the evidence that there is
 * something here worth making an account for, and a wall in front of it hides
 * exactly that. The buttons are what needs an identity, so they are what is
 * absent.
 *
 * Interest is a row per person rather than a counter, so the board can answer
 * the question a counter cannot: whether YOU already said yes. A number that
 * can only go up is also a number nobody believes.
 */
export function TopicBoard({
  t,
  micT,
  locale,
  signedIn,
  topics,
}: {
  t: T;
  /** The microphone's words on the proposal fields. */
  micT: Dictionary["chat"];
  locale: Locale;
  signedIn: boolean;
  topics: Topic[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = useCallback(
    async (topic: Topic) => {
      if (busy) return;
      setBusy(topic.id);
      setError(null);
      try {
        const res = await fetch(`/api/speaking/topics/${topic.id}/interest`, {
          method: topic.mine ? "DELETE" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({}),
        });
        if (!res.ok) {
          setError(t.failed);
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

  // An empty board is an invitation to propose, and only a signed-in visitor
  // can. Signed out it was a heading, a question and «No proposals yet.
  // Suggest something» with no way to: the section waits until there is
  // either a topic to read or somebody who may add one.
  if (topics.length === 0 && !signedIn) return null;

  return (
    <section aria-labelledby="board-heading" className="mt-12">
      <h2 id="board-heading" className="font-heading text-section leading-tight tracking-display text-fg-primary">
        {t.boardTitle}
      </h2>
      <p className="mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.boardLead}</p>

      {topics.length === 0 && <p className="mt-4 font-mono text-sm text-fg-muted">{t.boardEmpty}</p>}

      {topics.length > 0 && (
        <ul className="mt-4 grid gap-px overflow-hidden rounded-control border border-border-subtle bg-border-subtle sm:grid-cols-2">
          {topics.map((topic) => (
            <li key={topic.id} className="flex flex-col bg-surface-page p-4">
              <h3 className="font-heading text-lg leading-tight tracking-display text-fg-primary">{topic.title}</h3>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-fg-secondary">{topic.pitch}</p>

              <p className="mt-3 font-mono text-caption uppercase tracking-caps text-fg-muted">
                {topic.interest} {t.wouldCome}
                {topic.roundId && ` · ${t.scheduled}`}
                {/*
                  A signal, never a gate: a host may schedule anything, and a
                  new instance with three users has to be able to hold its first
                  round. In the accent colour because it is addressed at a
                  reader who could act on it — "Runde eröffnen" is on this same
                  page, with a selector carrying exactly these topics — and
                  flat grey next to the count read as one more dead caption.
                */}
                {!topic.roundId && topic.interest >= INTEREST_TO_SCHEDULE && (
                  <span className="text-fg-muted"> · {t.scheduleIt}</span>
                )}
              </p>

              {signedIn && (
                <button
                  type="button"
                  onClick={() => void toggle(topic)}
                  disabled={busy === topic.id}
                  className={
                    topic.mine
                      ? "mt-3 min-h-11 self-start px-2 font-mono text-caption uppercase tracking-caps text-fg-muted disabled:opacity-50"
                      : "mt-3 min-h-11 self-start rounded-control border border-border-strong px-4 text-sm font-semibold text-fg-primary disabled:opacity-50"
                  }
                >
                  {topic.mine ? t.imOut : t.imIn}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}

      {signedIn ? <ProposeTopic t={t} micT={micT} locale={locale} onDone={() => router.refresh()} /> : null}
    </section>
  );
}

function ProposeTopic({
  t,
  micT,
  locale,
  onDone,
}: {
  t: T;
  micT: Dictionary["chat"];
  locale: Locale;
  onDone: () => void;
}) {
  const [title, setTitle] = useState("");
  const [pitch, setPitch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (busy || !title.trim() || !pitch.trim()) return;
      setBusy(true);
      setError(null);
      try {
        const res = await fetch("/api/speaking/topics", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ title, pitch }),
        });
        if (!res.ok) {
          setError(apiErrorMessage(res.status, t));
          return;
        }
        setTitle("");
        setPitch("");
        onDone();
      } catch {
        setError(t.failed);
      } finally {
        setBusy(false);
      }
    },
    [busy, title, pitch, onDone, t],
  );

  return (
    <DisclosureForm title={t.proposeTitle} onSubmit={submit}>
        <div>
          <label className={LABEL} htmlFor="topic-title">
            {t.topicTitleLabel}
          </label>
          <TextField
            id="topic-title"
            multiline={false}
            value={title}
            onValueChange={setTitle}
            placeholder={t.topicTitlePlaceholder}
            required
            maxLength={MAX_TITLE_LENGTH}
            micT={micT}
            locale={locale}
            className="mt-1"
          />
        </div>
        <div>
          <label className={LABEL} htmlFor="topic-pitch">
            {t.pitchLabel}
          </label>
          <TextField
            id="topic-pitch"
            multiline={false}
            value={pitch}
            onValueChange={setPitch}
            placeholder={t.pitchPlaceholder}
            required
            maxLength={MAX_PITCH_LENGTH}
            micT={micT}
            locale={locale}
            className="mt-1"
          />
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="min-h-12 rounded-control bg-action px-5 text-base font-semibold text-on-action disabled:opacity-50"
        >
          {busy ? t.proposing : t.propose}
        </button>
    </DisclosureForm>
  );
}
