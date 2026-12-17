"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { useDisplay } from "../course/use-display";
import { currentCourse } from "@/lib/course/current";
import { pickClip } from "@/lib/channels/clip";
import { keyWords } from "@/lib/channels/keywords";
import { BLANK, missed as missedLines, reduce, resume, tally, toRecord, transcriptVisible, type LessonEvent, type LessonShape, type LessonState } from "@/lib/channels/lesson";
import type { Question, QuestionSet } from "@/lib/channels/questions";
import { clock, type Transcript } from "@/lib/channels/transcript";
import type { TranscriptState, VideoDetail } from "@/lib/channels/store";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { recordPractice } from "@/lib/browser/streak-store";
import { useByok } from "../byok/use-byok";
import { PRIMARY, SECONDARY } from "../exercises/actions";
import { TranscriptView } from "./video-transcript";
import { videoStore, writeRecord } from "@/lib/browser/video-store";
import { useYouTubePlayer } from "./youtube-player";
import { useAudioPlayer } from "./audio-player";
import { KeyWords, LessonBefore, PlayerControls } from "./lesson-before";
import { QuestionBlock, Stage } from "./lesson-question";
import { LessonSummary } from "./lesson-summary";

type T = Dictionary["channels"]["lesson"];

/**
 * One piece, in the order `lib/channels/lesson.ts` lays out: the gist
 * question BEFORE the first listen, the clip, the answer; a second listen
 * with the detail questions where the policy allows them, each answered with
 * the line that was said and a button that plays it; then the count, the
 * lines to hear again, and the transcript — which opens by itself only after
 * the attempt, and at any time for somebody who asks for it.
 *
 * THIS FILE IS THE WIRING: players, fetches, storage. What happens next is
 * the reducer's; what a step looks like is `lesson-before`, `lesson-question`
 * and `lesson-summary`.
 *
 * The transcript and the questions are fetched the first time anybody opens
 * the piece and kept for everyone after; what THIS person answered stays in
 * this browser (`video-store.ts`). The screen starts from that record, so the
 * piece is where it was left tomorrow.
 */
export function VideoLesson({ video, t, locale, videoUrl }: { video: VideoDetail; t: T; locale: Locale; videoUrl: string }) {
  const display = useDisplay();
  const storageReady = useStorageReady();
  const { config: byok } = useByok();
  const isEpisode = video.kind === "podcast";
  const [mountRef, youtube] = useYouTubePlayer(video.id, locale, !isEpisode);
  const [audioRef, audio] = useAudioPlayer();
  const player = isEpisode ? audio : youtube;
  const progress = useBrowserStore(videoStore);

  const [transcript, setTranscript] = useState<Transcript | null>(video.transcript);
  const [tstate, setTstate] = useState<TranscriptState>(video.transcript ? "ready" : video.transcriptState);
  const [questions, setQuestions] = useState<QuestionSet | null>(video.questions);
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [noneReason, setNoneReason] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [played, setPlayed] = useState(false);
  // What this visit changed; until then the lesson is where the browser left it.
  const [local, setLocal] = useState<LessonState | null>(null);

  const all: Question[] = useMemo(() => (questions ? [questions.gist, ...questions.detail] : []), [questions]);
  const shape: LessonShape = useMemo(() => ({ scope: questions?.scope ?? "full", detail: questions?.detail.length ?? 0 }), [questions]);
  const kept = storageReady ? progress?.[video.id] : undefined;
  const state: LessonState = local ?? (questions ? resume(kept, shape) : BLANK);
  const stage = loading ? "loading" : questions ? state.stage : "before";
  const lines = useMemo(() => transcript?.lines ?? [], [transcript]);
  const clip = useMemo(() => (questions ? questions.clip : pickClip(lines)), [questions, lines]);
  const setBounds = player.setBounds;

  // The player is held to the clip while there is one.
  useEffect(() => {
    setBounds(clip ? { start: clip.start, end: clip.end } : null);
  }, [clip, setBounds]);

  const dispatch = useCallback(
    (event: LessonEvent, withShape: LessonShape = shape) => {
      const next = reduce(state, event, withShape);
      if (next === state) return;
      setLocal(next);
      writeRecord(video.id, { ...toRecord(next), at: new Date().toISOString(), variety: currentCourse().id });
      if (next.stage === "done" && state.stage !== "done") recordPractice();
    },
    [state, shape, video.id],
  );

  /** A line, or the clip, played on request. The first play of the clip is not a replay. */
  const replayLine = useCallback(
    (seconds: number) => {
      player.seekTo(seconds);
      dispatch({ type: "replay" });
    },
    [player, dispatch],
  );
  const playClip = useCallback(() => {
    player.replay();
    if (played) dispatch({ type: "replay" });
    setPlayed(true);
  }, [player, played, dispatch]);

  const words = useMemo(() => {
    // Named only where the speaker is not known to use the bridge itself.
    if (!clip || video.channelSpoken === "standard") return [];
    return keyWords(lines.slice(clip.from, clip.to), display.vocabulary);
  }, [clip, lines, video.channelSpoken, display]);

  const fetchQuestions = useCallback(async (): Promise<QuestionSet | null> => {
    const res = await fetch(`/api/videos/${video.id}/questions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ byok }),
    });
    if (res.ok) {
      const { questions: set } = (await res.json()) as { questions: QuestionSet };
      setQuestions(set);
      return set;
    }
    setProblem(res.status === 503 ? t.questionsUnconfigured : t.questionsFailed);
    return null;
  }, [video.id, byok, t.questionsUnconfigured, t.questionsFailed]);

  function begin(set: QuestionSet) {
    setPlayed(false);
    dispatch({ type: "start" }, { scope: set.scope, detail: set.detail.length });
  }

  /** The button: get a transcript if there is none, then questions, then begin. */
  async function start() {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    setLoading(true);
    try {
      if (!transcript) {
        const res = await fetch(`/api/videos/${video.id}/transcript`, { method: "POST" });
        const data = (await res.json().catch(() => ({}))) as { state?: TranscriptState; transcript?: Transcript; reason?: string };
        if (data.state === "ready" && data.transcript) {
          setTranscript(data.transcript);
          setTstate("ready");
        } else {
          setTstate(data.state ?? (isEpisode ? "none" : "blocked"));
          setNoneReason(data.reason ?? null);
          return;
        }
      }
      const set = questions ?? (await fetchQuestions());
      // Without questions the text is all there is: show it.
      if (set) begin(set);
      else setLocal({ ...BLANK, transcriptOpen: true });
    } catch {
      setProblem(t.questionsFailed);
    } finally {
      setLoading(false);
      setBusy(false);
    }
  }

  async function pasted(text: string): Promise<"ok" | "bad" | "failed"> {
    setBusy(true);
    try {
      const res = await fetch(`/api/videos/${video.id}/transcript`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pasted: text }),
      });
      if (res.status === 422) return "bad";
      if (!res.ok) return "failed";
      const data = (await res.json()) as { transcript: Transcript };
      setTranscript(data.transcript);
      setTstate("ready");
      setQuestions(null);
      setLoading(true);
      const set = await fetchQuestions();
      setLoading(false);
      if (!set) {
        setLocal({ ...BLANK, transcriptOpen: true });
        return "failed";
      }
      begin(set);
      return "ok";
    } catch {
      return "failed";
    } finally {
      setBusy(false);
    }
  }

  const { right, total } = tally(state, all.map((q) => q.answer));
  const missed = useMemo(() => missedLines(state, all), [state, all]);
  const missedSet = useMemo(() => new Set(missed), [missed]);
  const gistAnswered = state.chosen[0] !== null && state.chosen[0] !== undefined;
  const showTranscript = transcriptVisible(state);
  const clipNote = clip ? fill(t.clipNote, { from: clock(clip.start), to: clock(clip.end) }) : null;
  const notes = [questions?.scope === "gist" ? t.gistOnly : null, clipNote ?? (questions?.truncated ? t.truncatedNote : null)].filter((n): n is string => n !== null);

  return (
    <div className="flex flex-col gap-8">
      {/* The player keeps its place at the top of the screen on a phone while
          the questions scroll under it. */}
      <div className="sticky top-0 z-10 -mx-5 bg-surface-page sm:static sm:mx-0">
        {isEpisode ? (
          <div className="flex items-center gap-4 px-5 pt-3 sm:px-0">
            {(video.thumbnailUrl ?? video.channelImageUrl) && (
              // The show's artwork, from its feed; a remote host the image
              // loader is not configured for, at thumbnail size.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={video.thumbnailUrl ?? video.channelImageUrl ?? ""} alt="" width={96} height={96} className="size-24 shrink-0 rounded-control bg-surface-sunk object-cover" />
            )}
            {/* The browser's own player: it already has play, pause, a
                scrubber and a time. Below it, the controls a learner uses
                most, at thumb size. */}
            <audio ref={audioRef} controls preload="metadata" src={video.mediaUrl ?? undefined} onTimeUpdate={audio.onTimeUpdate} className="w-full min-w-0" />
          </div>
        ) : (
          <div ref={mountRef} className="aspect-video w-full bg-surface-sunk [&_iframe]:h-full [&_iframe]:w-full" />
        )}
        <PlayerControls t={t} ready={player.ready} slow={player.slow} clip={clip && stage !== "before" && stage !== "loading" ? (played ? "again" : "first") : null} onClip={playClip} onBack={() => player.back(5)} onSlow={player.toggleSlow} />
      </div>

      {stage === "before" && (
        <LessonBefore t={t} tstate={tstate} isEpisode={isEpisode} noneReason={noneReason} problem={problem} busy={busy} videoUrl={videoUrl} onStart={() => void start()} onPasted={pasted} />
      )}

      {stage === "loading" && (
        <p role="status" className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">
          {transcript ? t.writing : isEpisode ? t.transcribing : t.preparing}
        </p>
      )}

      {questions && stage === "gist" && (
        <Stage title={t.gistTitle} hint={t.gistHint}>
          {!gistAnswered && <KeyWords t={t} words={words} lang={display.tag} dir={display.dir} />}
          <QuestionBlock q={questions.gist} chosen={state.chosen[0] ?? null} onPick={(o) => dispatch({ type: "answer", index: 0, option: o })} t={t} lines={lines} onReplay={replayLine} />
          {notes.map((note) => (
            <p key={note} className="mt-4 mb-0 max-w-measure text-sm leading-relaxed text-fg-secondary">
              {note}
            </p>
          ))}
          {gistAnswered && questions.scope === "full" && (
            <button type="button" onClick={() => dispatch({ type: "second-listen" })} className={`${PRIMARY} mt-4`}>
              {t.detailTitle} →
            </button>
          )}
        </Stage>
      )}

      {questions && stage === "detail" && (
        <Stage title={t.detailTitle} hint={t.detailHint}>
          <ol className="flex flex-col gap-6">
            {questions.detail.map((q, i) => (
              <li key={i}>
                <QuestionBlock q={q} number={i + 1} chosen={state.chosen[i + 1] ?? null} onPick={(o) => dispatch({ type: "answer", index: i + 1, option: o })} t={t} lines={lines} onReplay={replayLine} />
              </li>
            ))}
          </ol>
        </Stage>
      )}

      {questions && stage === "done" && (
        <LessonSummary t={t} locale={locale} right={right} total={total} missed={missed} lines={lines} notes={notes} onReplay={replayLine} onAgain={() => begin(questions)} />
      )}

      {transcript && stage !== "loading" && (
        <div>
          {stage !== "done" && (
            <div className="flex flex-col gap-1">
              {!showTranscript && questions && stage !== "before" && <p className="mb-0 max-w-measure text-sm text-fg-secondary">{t.transcriptLater}</p>}
              <button type="button" onClick={() => setLocal({ ...state, transcriptOpen: !showTranscript })} aria-pressed={showTranscript} className={`${SECONDARY} self-start`}>
                {showTranscript ? t.hideTranscript : t.showTranscript}
              </button>
            </div>
          )}
          {showTranscript && (
            <div className={stage !== "done" ? "mt-4" : ""}>
              <TranscriptView t={t} transcript={transcript} missed={missedSet} onSeek={player.seekTo} lang={transcript.lang || undefined} />
            </div>
          )}
        </div>
      )}

      {questions?.model && stage !== "before" && stage !== "loading" && (
        <p className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.writtenBy}</p>
      )}
    </div>
  );
}
