"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { VOICE_NOTE_MAX_MS, VOICE_NOTE_MIN_MS, VOICE_NOTE_RETENTION_DAYS } from "@/lib/domain/exchange/voice-note";
import { useRecorder } from "../../speaking/use-recorder";
import { TakePlayback } from "../../speaking/take-playback";

type T = Dictionary["stammtisch"]["exchange"]["voice"];

const PRIMARY = "inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";

/**
 * Record a voice note, hear it, send it (PRD T04): the content of a sheet in
 * the exchange messenger. The capture and the playback are the speaking
 * page's own (`useRecorder`, `TakePlayback`), so the microphone behaves the
 * same everywhere and the take is heard before anything leaves the device.
 * The rule it keeps is `voice-note.ts`, said in `t.lead` before recording.
 */
export function VoiceNoteRecorder({ t, speaking, conversation, onSent, onCancel }: { t: T; speaking: Dictionary["speaking"]; conversation: string; onSent: () => void; onCancel: () => void }) {
  const recorder = useRecorder({ retainAudio: true });
  const [state, setState] = useState<"idle" | "sending" | "failed" | "early" | "short">("idle");
  const { reset } = recorder;
  // The microphone goes out when the sheet closes.
  useEffect(() => reset, [reset]);
  const totalMs = recorder.delivery?.totalMs ?? recorder.elapsedMs;

  async function send() {
    const audio = recorder.audio;
    if (!audio) return;
    if (totalMs < VOICE_NOTE_MIN_MS) return setState("short");
    setState("sending");
    const form = new FormData();
    form.set("audio", audio, "note");
    form.set("durationMs", String(Math.min(VOICE_NOTE_MAX_MS, Math.round(totalMs))));
    form.set("clientId", `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`);
    const response = await fetch(`/api/stammtisch/exchange/conversations/${conversation}/voice`, { method: "POST", body: form }).catch(() => null);
    if (response?.ok) {
      recorder.reset();
      onSent();
      return;
    }
    // The status, never the server's words: 409 is «the other person has not answered yet» (the voice route).
    setState(response?.status === 409 ? "early" : "failed");
  }

  const start = () => {
    setState("idle");
    void recorder.start(VOICE_NOTE_MAX_MS / 1000);
  };

  return (
    <div className="flex min-w-0 flex-col gap-4" data-exchange-voice data-record-state={recorder.state}>
      <p className="mb-0 text-sm leading-relaxed text-fg-secondary">{fill(t.lead, { days: String(VOICE_NOTE_RETENTION_DAYS), seconds: String(VOICE_NOTE_MAX_MS / 1000) })}</p>
      {recorder.state === "error" && (
        <p role="alert" className="mb-0 text-sm text-fg-secondary">
          {recorder.error === "denied" ? t.denied : recorder.error === "unsupported" ? t.unsupported : t.failed}
        </p>
      )}
      {(recorder.state === "idle" || recorder.state === "error" || recorder.state === "asking") && (
        <button type="button" className={`${PRIMARY} self-start`} disabled={recorder.state === "asking"} onClick={start} data-exchange-voice-record>
          ● {t.record}
        </button>
      )}
      {recorder.state === "recording" && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={PRIMARY} onClick={recorder.stop} data-exchange-voice-stop>
            ■ {t.stop}
          </button>
          {/* A dead microphone shows as a bar that does not move. */}
          <span aria-hidden className="h-2 w-28 overflow-hidden rounded-full bg-surface-raised">
            <span className="block h-full bg-fg-primary transition-[width] duration-75" style={{ width: `${Math.round(Math.min(1, recorder.level) * 100)}%` }} />
          </span>
          <span className="font-mono text-caption tabular-nums text-fg-muted">{(recorder.elapsedMs / 1000).toFixed(1)} s</span>
        </div>
      )}
      {recorder.state === "done" && recorder.playbackUrl && (recorder.delivery ? (
        <TakePlayback t={{ ...speaking, playbackTitle: t.preview, playbackLegend: t.previewLegend }} url={recorder.playbackUrl} delivery={recorder.delivery} />
      ) : (
        <audio controls src={recorder.playbackUrl} className="w-full max-w-sm" aria-label={t.preview} />
      ))}
      {recorder.state === "done" && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={PRIMARY} disabled={state === "sending" || !recorder.audio} onClick={() => void send()} data-exchange-voice-send>
            {state === "sending" ? t.sending : t.send}
          </button>
          <button type="button" className={QUIET} onClick={start}>
            {t.again}
          </button>
        </div>
      )}
      {state === "short" && <p role="alert" className="mb-0 text-sm text-fg-secondary">{t.short}</p>}
      {state === "early" && <p role="alert" className="mb-0 text-sm text-fg-secondary">{t.early}</p>}
      {state === "failed" && <p role="alert" className="mb-0 text-sm text-fg-secondary">{t.failed}</p>}
      <button type="button" className={`${QUIET} self-start`} onClick={onCancel}>
        {t.cancel}
      </button>
    </div>
  );
}
