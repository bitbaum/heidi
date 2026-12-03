"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { MAX_RECORDING_MS, MIN_RECORDING_MS } from "@/lib/domain/review/recordings";
import { useRecorder } from "../speaking/use-recorder";
import { noteRecorded, readerState } from "./review-store";

type T = Dictionary["nativeReview"]["record"];
type Sent = "sending" | "failed";

/**
 * One line, said aloud by the reader who has just accepted it, and sent.
 *
 * MOUNTED FOR ONE LINE AT A TIME (the parent opens it on the line whose
 * «record» was pressed): one microphone, one recorder, and the lit indicator
 * goes out when the reader moves on.
 *
 * WHAT THE READER SEES, IN ORDER: record → done → their own take to listen
 * to → send, with the sentence about what sending allows standing beside
 * that button and nowhere else. Nothing leaves the device before «send»:
 * the take is held in this page's memory, and «again» drops it.
 *
 * AFTER SENDING the line offers to take the recording back, on this page
 * and on every later visit from the same browser (`ReviewState.recorded`).
 */
export function RecordLine({ scene, line, t, onSent }: { scene: string; line: number; t: T; onSent?: () => void }) {
  const recorder = useRecorder({ retainAudio: true });
  const [sent, setSent] = useState<Sent | null>(null);
  const [short, setShort] = useState(false);

  // The microphone is given back when the reader leaves the line.
  const { reset } = recorder;
  useEffect(() => reset, [reset]);

  const totalMs = recorder.delivery?.totalMs ?? recorder.elapsedMs;

  async function send() {
    const audio = recorder.audio;
    if (!audio) return;
    if (totalMs < MIN_RECORDING_MS) {
      setShort(true);
      return;
    }
    setSent("sending");
    const reader = readerState();
    const form = new FormData();
    form.set("reader", reader.id);
    form.set("scene", scene);
    form.set("line", String(line));
    form.set("durationMs", String(Math.min(MAX_RECORDING_MS, Math.round(totalMs))));
    // Sent because the reader pressed the button this sentence stands beside.
    form.set("consent", "true");
    if (reader.origin) form.set("origin", reader.origin);
    if (reader.via) form.set("via", reader.via);
    form.set("audio", audio, "line");
    try {
      const response = await fetch("/api/review/recording", { method: "POST", body: form });
      if (!response.ok) throw new Error(String(response.status));
      // The parent closes this recorder, and the line then offers to take
      // the recording back (`TakeBack`), which is also where "kept" is said.
      noteRecorded(scene, line, true);
      recorder.reset();
      onSent?.();
    } catch {
      setSent("failed");
    }
  }

  const button = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised";
  const primary = "inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90 disabled:opacity-60";

  return (
    <div className="mt-4 max-w-measure" data-record-line={line} data-record-state={recorder.state}>
      {recorder.state === "error" && (
        <p className="mb-3 text-sm leading-relaxed text-fg-secondary" role="alert">
          {recorder.error === "denied" ? t.denied : recorder.error === "unsupported" ? t.unsupported : t.failed}
        </p>
      )}

      {(recorder.state === "idle" || recorder.state === "error" || recorder.state === "asking") && (
        <button type="button" data-record="start" disabled={recorder.state === "asking"} onClick={() => { setShort(false); setSent(null); void recorder.start(MAX_RECORDING_MS / 1000); }} className={button}>
          ● {t.start}
        </button>
      )}

      {recorder.state === "recording" && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" data-record="stop" onClick={recorder.stop} className={primary}>
            ■ {t.stop}
          </button>
          {/* A dead microphone shows as a bar that does not move. */}
          <span aria-hidden className="h-2 w-28 overflow-hidden rounded-full bg-surface-raised">
            <span className="block h-full bg-fg-primary transition-[width] duration-75" style={{ width: `${Math.round(Math.min(1, recorder.level) * 100)}%` }} />
          </span>
          <span className="font-mono text-caption tabular-nums text-fg-muted">{(recorder.elapsedMs / 1000).toFixed(1)} s</span>
        </div>
      )}

      {recorder.state === "done" && recorder.playbackUrl && (
        <div>
          <audio controls src={recorder.playbackUrl} className="w-full max-w-sm" data-record-playback />
          {short && <p className="mt-2 text-sm text-fg-secondary" role="alert">{t.short}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" data-record="send" disabled={sent === "sending"} onClick={() => void send()} className={primary}>
              {sent === "sending" ? t.sending : t.send}
            </button>
            <button type="button" data-record="again" onClick={() => { setShort(false); setSent(null); void recorder.start(MAX_RECORDING_MS / 1000); }} className={button}>
              {t.again}
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">{t.consent}</p>
          {sent === "failed" && <p className="mt-2 text-sm text-fg-secondary" role="alert" data-record-status="failed">{t.failed}</p>}
        </div>
      )}
    </div>
  );
}

/** A line already sent from this browser: the way to take it back. */
export function TakeBack({ scene, line, t, onTaken }: { scene: string; line: number; t: T; onTaken?: () => void }) {
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");

  async function takeBack() {
    setState("sending");
    try {
      const response = await fetch("/api/review/recording", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reader: readerState().id, scene, line }),
      });
      if (!response.ok) throw new Error(String(response.status));
      // The line stops being "recorded" for this browser, so this component
      // goes away with it: the parent says that it is deleted (`onTaken`).
      noteRecorded(scene, line, false);
      onTaken?.();
    } catch {
      setState("failed");
    }
  }

  return (
    <p className="mt-3 text-sm text-fg-muted">
      {t.kept}{" "}
      <button type="button" data-record="take-back" disabled={state === "sending"} onClick={() => void takeBack()} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-fg-primary">
        {t.takeBack}
      </button>
      {state === "failed" && <span role="alert"> {t.failed}</span>}
    </p>
  );
}
