"use client";

import { useCallback, useRef, useState } from "react";
import type { Delivery } from "@bitbaum/speechkit";
import type { Dictionary } from "@/lib/i18n";
import { clock } from "@/lib/channels/transcript";
import { progress, seekMs, segments } from "@/lib/domain/speaking/timeline";

type T = Dictionary["speaking"];

/** One arrow key moves this far. */
const STEP_MS = 2_000;

/**
 * The learner's own take, to hear again, with their pauses drawn on the bar.
 *
 * WHAT IT IS: the recording that was just made, played from this page's
 * memory (`use-recorder.ts`, `playbackUrl` — never stored, never sent), and
 * the pauses the measurement found, as lighter stretches. Tap the bar to go
 * there. Hearing where you stopped is the feedback; the bar only shows where
 * to listen.
 *
 * WHAT IT IS NOT: a comparison with anybody. There is no model waveform, no
 * mark and no pronunciation score — the sentence on this screen that says so
 * stays true.
 *
 * The length comes from the measurement, not from the element: a recording
 * straight out of MediaRecorder reports no duration.
 */
export function TakePlayback({ t, url, delivery }: { t: T; url: string; delivery: Delivery }) {
  const element = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentMs, setCurrentMs] = useState(0);
  const totalMs = delivery.totalMs;
  const bar = segments(totalMs, delivery.pauseSpans);

  const seek = useCallback(
    (ms: number) => {
      const a = element.current;
      if (!a) return;
      const to = Math.max(0, Math.min(totalMs, ms));
      a.currentTime = to / 1000;
      setCurrentMs(to);
    },
    [totalMs],
  );

  const toggle = useCallback(() => {
    const a = element.current;
    if (!a) return;
    if (a.paused) void a.play().catch(() => undefined);
    else a.pause();
  }, []);

  return (
    <div className="mt-6 border-t border-border-subtle pt-5">
      <p className="mb-0 font-heading text-lg leading-tight text-fg-primary">{t.playbackTitle}</p>
      {/* No `controls`: the bar below is the scrubber, and it is the one that
          knows where the pauses are. */}
      <audio
        ref={element}
        src={url}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrentMs(0);
        }}
        onTimeUpdate={(event) => setCurrentMs(event.currentTarget.currentTime * 1000)}
      />
      <div className="mt-3 flex items-center gap-3">
        <button type="button" onClick={toggle} className="inline-flex min-h-11 shrink-0 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary">
          {playing ? `❚❚ ${t.playbackPause}` : `▶ ${t.playbackPlay}`}
        </button>
        <span className="shrink-0 font-mono text-caption tabular-nums text-fg-muted">
          {clock(currentMs / 1000)} / {clock(totalMs / 1000)}
        </span>
      </div>
      {/* A slider to assistive technology, a bar to a thumb: h-11 of touch
          target around a thinner drawing. */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={t.playbackBar}
        aria-valuemin={0}
        aria-valuemax={Math.round(totalMs / 1000)}
        aria-valuenow={Math.round(currentMs / 1000)}
        aria-valuetext={`${clock(currentMs / 1000)} / ${clock(totalMs / 1000)}`}
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          seek(seekMs(event.clientX - box.left, box.width, totalMs));
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") seek(currentMs - STEP_MS);
          else if (event.key === "ArrowRight") seek(currentMs + STEP_MS);
          else if (event.key === "Home") seek(0);
          else if (event.key === " " || event.key === "Enter") toggle();
          else return;
          event.preventDefault();
        }}
        className="relative mt-2 flex h-11 w-full min-w-0 cursor-pointer items-center"
      >
        <div className="relative h-4 w-full overflow-hidden rounded-control border border-border-strong">
          {bar.map((segment) => (
            <span
              key={segment.startMs}
              aria-hidden="true"
              data-kind={segment.kind}
              className={`absolute inset-y-0 ${segment.kind === "pause" ? "bg-surface-sunk" : "bg-fg-primary"}`}
              style={{ left: `${segment.from * 100}%`, width: `${segment.width * 100}%` }}
            />
          ))}
          <span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-accent" style={{ left: `${progress(currentMs, totalMs) * 100}%` }} />
        </div>
      </div>
      <p className="mt-1 mb-0 max-w-measure text-sm leading-relaxed text-fg-muted">{t.playbackLegend}</p>
    </div>
  );
}
