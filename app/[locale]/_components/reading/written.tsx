"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { wordsScope } from "@/lib/domain/practice/scope";
import { FIELDS, isThin, practiceWords } from "@/lib/domain/interests/fields";
import type { ReadingText } from "@/lib/domain/reading/text";
import { INTERESTS, type Interest } from "@/lib/listening/interests";
import { profileStore } from "../profile/profile-store";
import { useByok } from "../byok/use-byok";
import { SessionLink } from "../session/links";

const QUIET =
  "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary transition-colors hover:bg-surface-raised disabled:opacity-60";

type Result =
  | { state: "idle" }
  | { state: "writing"; kind: "interest" | "news" }
  | { state: "shown"; text: ReadingText; label: string; source?: { headline: string; link: string } }
  | { state: "error"; message: string };

/**
 * «Zu deinen Themen» on the reading page (practice plan §6).
 *
 * For each interest the learner chose in the profile (every interest, while
 * none is chosen): the course's words for it, a practice run of
 * them, and two buttons. One asks Heidi for a short text on the topic, the
 * other for a retelling of the news of the day. Nothing is written until a
 * button is pressed, and what comes back has passed the same gate as the
 * chat's lines; the label says nobody has read it.
 */
export function Written({ t, options, locale }: { t: Dictionary["reading"]["written"]; options: Dictionary["profile"]["interests"]["options"]; locale: Locale }) {
  const ready = useStorageReady();
  const chosen = useBrowserStore(profileStore)?.interests ?? [];
  const { config: byok } = useByok();
  const [picked, setPicked] = useState<Interest | null>(null);
  const [result, setResult] = useState<Result>({ state: "idle" });
  const [meaning, setMeaning] = useState(false);

  if (!ready) return <div aria-hidden="true" className="min-h-24" />;

  // The learner's own interests, from the profile; with none chosen, every
  // interest, so the section works before the profile is filled in.
  const offered: readonly Interest[] = chosen.length > 0 ? chosen : INTERESTS;
  const topic = picked && offered.includes(picked) ? picked : (offered[0] ?? null);
  const busy = result.state === "writing";

  async function ask(kind: "interest" | "news") {
    if (!topic && kind === "interest") return;
    setResult({ state: "writing", kind });
    setMeaning(false);
    try {
      const response = await fetch("/api/reading/write", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, interest: topic, locale, byok }),
      });
      if (response.status === 429) return setResult({ state: "error", message: t.limit });
      const body = (await response.json()) as { ok: boolean; reason?: string; text?: ReadingText; label?: string; source?: { headline: string; link: string } };
      if (body.ok && body.text && body.label) return setResult({ state: "shown", text: body.text, label: body.label, ...(body.source ? { source: body.source } : {}) });
      setResult({ state: "error", message: body.reason === "refused" ? t.refused : t.failed });
    } catch {
      setResult({ state: "error", message: t.failed });
    }
  }

  return (
    <div className="max-w-measure">
      <p className="mb-0 text-base leading-relaxed text-fg-secondary">{t.lead}</p>
      <div role="group" aria-label={t.choose} className="mt-5 flex flex-wrap gap-2">
        {offered.map((interest) => (
          <button
            key={interest}
            type="button"
            aria-pressed={interest === topic}
            onClick={() => setPicked(interest)}
            className="choice min-h-11 min-w-0 px-4 py-2 text-left text-sm font-medium text-fg-primary"
          >
            {options[interest]}
          </button>
        ))}
      </div>
      {topic && (
        <div className="mt-5">
          <p className="mb-0 text-sm text-fg-muted">
            {fill(t.words, { n: String(FIELDS[topic].words.length) })}
            {isThin(topic) && <> {t.thin}</>}
          </p>
          <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-secondary">{FIELDS[topic].words.slice(0, 12).join(" · ")}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <SessionLink locale={locale} scope={wordsScope(practiceWords(topic))} className={QUIET}>
              {t.practise}
            </SessionLink>
            <button type="button" disabled={busy} onClick={() => void ask("interest")} className={QUIET}>
              {t.write}
            </button>
          </div>
        </div>
      )}
      <div className="mt-3">
        <button type="button" disabled={busy} onClick={() => void ask("news")} className={QUIET}>
          {t.news}
        </button>
      </div>
      <div aria-live="polite" className="mt-6">
        {busy && <p className="mb-0 text-sm text-fg-muted">{t.writing}</p>}
        {result.state === "error" && <p className="mb-0 text-sm text-fg-secondary">{result.message}</p>}
        {result.state === "shown" && (
          <article className="rounded-control border border-border-subtle bg-surface-base p-4 sm:p-5">
            <p className="kicker mb-3 font-normal">{result.label}</p>
            {result.text.title && <h3 className="mb-3 font-heading text-xl font-semibold text-fg-primary">{result.text.title}</h3>}
            <div className="space-y-2">
              {result.text.sentences.map((s, i) => (
                <p key={i} className="mb-0 text-base leading-relaxed text-fg-primary">
                  {s.target}
                  {meaning && s.bridge && <span className="block text-sm text-fg-muted">{s.bridge}</span>}
                </p>
              ))}
            </div>
            <button type="button" aria-pressed={meaning} onClick={() => setMeaning((m) => !m)} className={`${QUIET} mt-4`}>
              {t.meaning}
            </button>
            {result.source && (
              <p className="mb-0 mt-4 text-sm text-fg-muted">
                {t.retold}{" "}
                <a href={result.source.link} target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-4 hover:text-accent">
                  {result.source.headline}
                </a>
              </p>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
