"use client";

import { useCallback, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { SITE_TIME_ZONE } from "@/lib/config/site";
import { newRoundBody, roundFormReady } from "@/lib/domain/speaking/round-view";
import { DURATIONS, type Cadence, type RoundFormat } from "@/lib/domain/speaking/types";
import { apiErrorMessage } from "@/lib/http/api-error";
import { DateInput } from "../shared/date-input";
import { DisclosureForm, FIELD, LABEL } from "../shared/disclosure-form";
import { TextField } from "../shared/text-field";

type T = Dictionary["speaking"];

/** Open a round. Collapsed behind a summary: most visitors are joining, not hosting. */
export function OpenRound({
  t,
  micT,
  locale,
  topics,
  busy,
  setBusy,
  onDone,
}: {
  t: T;
  micT: Dictionary["chat"];
  locale: Locale;
  topics: Array<{ id: string; title: string }>;
  busy: boolean;
  setBusy: (value: boolean) => void;
  onDone: () => void;
}) {
  const [title, setTitle] = useState("");
  const [topicId, setTopicId] = useState("");
  const [format, setFormat] = useState<RoundFormat>("circle");
  const [cadence, setCadence] = useState<Cadence>("weekly");
  const [durationMinutes, setDuration] = useState<number>(45);
  const [when, setWhen] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      const form = { title, topicId, format, cadence, durationMinutes, when, meetingUrl };
      if (busy || !roundFormReady(form)) return;
      setBusy(true);
      setError(null);
      try {
        const res = await fetch("/api/speaking/rounds", {
          method: "POST",
          headers: { "content-type": "application/json" },
          // The wall clock typed here becomes an instant in the host's own zone (`newRoundBody`).
          body: JSON.stringify(newRoundBody(form, Intl.DateTimeFormat().resolvedOptions().timeZone || SITE_TIME_ZONE)),
        });
        if (!res.ok) {
          setError(apiErrorMessage(res.status, t));
          return;
        }
        setTitle("");
        setWhen("");
        setMeetingUrl("");
        setTopicId("");
        onDone();
      } catch {
        setError(t.failed);
      } finally {
        setBusy(false);
      }
    },
    [busy, title, when, format, cadence, durationMinutes, meetingUrl, topicId, setBusy, onDone, t],
  );

  return (
    <DisclosureForm title={t.openTitle} hint={t.openHint} onSubmit={submit}>
        <div>
          <label className={LABEL} htmlFor="round-title">
            {t.roundTitleLabel}
          </label>
          <TextField
            id="round-title"
            multiline={false}
            value={title}
            onValueChange={setTitle}
            required
            maxLength={80}
            micT={micT}
            locale={locale}
            className="mt-1"
          />
        </div>

        {topics.length > 0 && (
          <div>
            <label className={LABEL} htmlFor="round-topic">
              {t.boardTitle}
            </label>
            <select id="round-topic" value={topicId} onChange={(e) => setTopicId(e.target.value)} className={FIELD}>
              <option value="">—</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* One column on a phone, two from `sm`. */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL} htmlFor="round-when">
              {t.whenLabel}
            </label>
            <DateInput
              id="round-when"
              type="datetime-local"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              required
              className={FIELD}
            />
          </div>
          <div>
            <label className={LABEL} htmlFor="round-duration">
              {t.durationLabel}
            </label>
            <select
              id="round-duration"
              value={durationMinutes}
              onChange={(e) => setDuration(Number(e.target.value))}
              className={FIELD}
            >
              {DURATIONS.map((d) => (
                <option key={d} value={d}>
                  {d} {t.minutes}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL} htmlFor="round-format">
              {t.formatLabel}
            </label>
            <select
              id="round-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as RoundFormat)}
              className={FIELD}
            >
              <option value="circle">{t.circle}</option>
              <option value="webinar">{t.webinar}</option>
            </select>
            <p className="mt-1 text-sm text-fg-muted">{format === "circle" ? t.circleHint : t.webinarHint}</p>
          </div>
          <div>
            <label className={LABEL} htmlFor="round-cadence">
              {t.cadenceLabel}
            </label>
            <select
              id="round-cadence"
              value={cadence}
              onChange={(e) => setCadence(e.target.value as Cadence)}
              className={FIELD}
            >
              <option value="once">{t.once}</option>
              <option value="weekly">{t.weekly}</option>
              <option value="fortnightly">{t.fortnightly}</option>
            </select>
          </div>
        </div>

        <div>
          <label className={LABEL} htmlFor="round-link">
            {t.linkLabel}
          </label>
          <input
            id="round-link"
            type="url"
            inputMode="url"
            value={meetingUrl}
            onChange={(e) => setMeetingUrl(e.target.value)}
            placeholder="https://"
            className={FIELD}
          />
          <p className="mt-1 max-w-measure text-sm leading-relaxed text-fg-muted">{t.linkHint}</p>
        </div>

        {error && <p role="alert" className="text-sm text-danger">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="min-h-12 rounded-control bg-action px-5 text-base font-semibold text-on-action disabled:opacity-50"
        >
          {busy ? t.opening : t.open}
        </button>
    </DisclosureForm>
  );
}
