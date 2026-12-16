"use client";

import type { Dictionary } from "@/lib/i18n";
import type { KeyWord } from "@/lib/channels/keywords";
import type { TranscriptState } from "@/lib/channels/store";
import { PRIMARY } from "../exercises/actions";
import { PastePanel } from "./video-transcript";
import { Meaning } from "../shared/meaning";
import { withArticle } from "@/lib/variety/display";
import { useDisplay } from "../course/use-display";
import type { WritingDirection } from "@/lib/variety/pack";

type T = Dictionary["channels"]["lesson"];

/**
 * Before the lesson: the way to a transcript when there is none, what went
 * wrong when something did, and the one button that begins.
 */
export function LessonBefore({
  t,
  tstate,
  isEpisode,
  noneReason,
  problem,
  busy,
  videoUrl,
  onStart,
  onPasted,
}: {
  t: T;
  tstate: TranscriptState;
  isEpisode: boolean;
  noneReason: string | null;
  problem: string | null;
  busy: boolean;
  videoUrl: string;
  onStart: () => void;
  onPasted: (text: string) => Promise<"ok" | "bad" | "failed">;
}) {
  return (
    <div className="flex flex-col gap-6">
      {tstate === "blocked" && !isEpisode && <PastePanel t={t} videoUrl={videoUrl} onPasted={onPasted} busy={busy} />}
      {tstate === "none" && (
        <p className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">
          {noneReason === "dialect" ? t.noTranscriptDialect : isEpisode ? t.noTranscriptEpisode : t.noTranscript}
        </p>
      )}
      {problem && (
        <p role="alert" className="mb-0 max-w-measure text-base leading-relaxed text-fg-secondary">
          {problem}
        </p>
      )}
      {tstate !== "none" && !problem && (
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onStart} disabled={busy} className={PRIMARY}>
            {t.start}
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Words the speaker probably uses, named before the first listen
 * (`lib/channels/keywords.ts`): the form to listen for, and what it means in
 * the language the questions are asked in. "Probably", because the text they
 * were found in says what was meant, not which word carried it.
 */
export function KeyWords({ t, words, lang, dir }: { t: T; words: readonly KeyWord[]; lang?: string; dir?: WritingDirection }) {
  const display = useDisplay();
  if (words.length === 0) return null;
  return (
    <div className="mb-4">
      <p className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.keyWordsTitle}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {words.map((word) => (
          <li key={word.target} className="rounded-control border border-border-subtle bg-surface-raised px-3 py-2 text-base text-fg-primary">
            <span lang={lang} dir={dir} className="font-semibold">
              {withArticle(word.target, display)}
            </span>
            <span lang={display.bridgeTag} className="text-fg-secondary">
              {" · "}
              <Meaning text={word.bridge} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The controls a learner uses most, at thumb size, under either player: the
 * clip from its start, five seconds back, and three-quarter speed.
 */
export function PlayerControls({
  t,
  ready,
  slow,
  clip,
  onClip,
  onBack,
  onSlow,
}: {
  t: T;
  ready: boolean;
  slow: boolean;
  /** Whether the clip button is offered, and whether the clip was played already. */
  clip: "first" | "again" | null;
  onClip: () => void;
  onBack: () => void;
  onSlow: () => void;
}) {
  const strong = "inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary disabled:opacity-40";
  return (
    <div className="flex flex-wrap items-center gap-2 px-5 py-2 sm:px-0">
      {clip && (
        <button type="button" disabled={!ready} onClick={onClip} className={strong}>
          ▶ {clip === "again" ? t.replayClip : t.playClip}
        </button>
      )}
      <button type="button" disabled={!ready} onClick={onBack} className={strong}>
        ↺ {t.back5}
      </button>
      <button type="button" disabled={!ready} onClick={onSlow} aria-pressed={slow} className="inline-flex min-h-11 items-center rounded-control border border-border-subtle px-4 text-sm text-fg-secondary disabled:opacity-40 aria-pressed:border-border-strong aria-pressed:text-fg-primary">
        {slow ? t.normalSpeed : t.slower}
      </button>
      {!ready && <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.playerLoading}</span>}
    </div>
  );
}
