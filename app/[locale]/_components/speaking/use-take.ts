"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { measureSpoken } from "@bitbaum/speechkit";
import { LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { useDisplay } from "../course/use-display";
import { deliveryNotes, recordingNotes, spokenNotes, type Note } from "@/lib/domain/speaking/feedback";
import { MAX_SAID_LENGTH } from "@/lib/domain/speaking/take";
import type { SpokenVarietyId } from "@/lib/domain/speaking/varieties";
import { useClientValue } from "@/lib/browser/store";
import { useTakes } from "./use-takes";
import { useRecorder, recordingSupported } from "./use-recorder";
import { useByok } from "../byok/use-byok";
import { useVoiceSettings } from "../voice/use-voice-settings";
import { decodeMeaning, type Meaning } from "@/lib/domain/speaking/meaning";
import { askOutcome, type AskOutcome } from "@/lib/domain/speaking/opinion";
import { useHeard } from "./use-heard";
import type { Plan } from "./use-plan";

export type Suggestion = { better: string; why?: string; flagged?: unknown[] };


/**
 * Everything a take IS, with nothing about how it looks: the variety chosen,
 * the recorder, what was measured, what was typed or heard, and the one
 * request for a suggestion. `speaking-practice.tsx` lays it out; the pieces
 * beside this file draw it.
 */
export function useTake({ locale, about, roundId, topicId, plan }: { locale: Locale; about?: string; roundId?: string | null; topicId?: string | null; plan: Plan }) {
  const display = useDisplay();
  /**
   * The varieties this pack can actually be practised in, target first.
   *
   * A projection, not the pack: `display.test.ts` fails the build if a
   * component imports `variety/active`, because the pack carries English prose
   * that must never reach a reader in another language. Names and booleans are
   * what survive, and names are what a switch needs.
   */
  const varieties = display.practice;
  const [varietyId, setVarietyId] = useState<SpokenVarietyId>(varieties[0]?.id ?? "target");
  const variety = varieties.find((v) => v.id === varietyId) ?? varieties[0];

  /**
   * Does THIS mode send the recording anywhere?
   *
   * The single fact the rest of the screen hangs off, and it is a property of
   * the variety rather than a setting: a variety Heidi cannot faithfully
   * transcribe has nothing to send audio for. Passed into the recorder before
   * the microphone opens — see the note on `retainAudio`.
   */
  const transcribes = Boolean(variety?.transcribable);

  const recorder = useRecorder({ retainAudio: transcribes });
  const { takes, ready, keep, forget, before } = useTakes();
  const byok = useByok();
  // The learner's own answer to "how much should Heidi say about my words".
  // Device-local, so it travels on the request rather than living in a table.
  const voice = useVoiceSettings();

  const [said, setSaid] = useState("");
  const [asking, setAsking] = useState(false);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  /** What the deterministic gate found, computed server-side. See `ask`. */
  const [language, setLanguage] = useState<Note[]>([]);
  const [askedOnce, setAskedOnce] = useState(false);
  /** How the last request for an opinion ended; `said-panel.tsx` has a sentence for each. */
  const [asked, setAsked] = useState<AskOutcome | null>(null);

  const takeId = recorder.takeId;
  const previous = takeId ? before(takeId) : undefined;

  /**
   * The half that needs no pack, no model and no network.
   *
   * The word notes need a pack, which a component may
   * not import — the pack carries English prose that must never reach a reader
   * in another language, and `lib/variety/display.test.ts` fails the build over
   * it. So the page assembles the pure halves here and the gate half arrives
   * from the route, already reduced to ids.
   */
  const feedback = useMemo(() => {
    if (!recorder.delivery) return null;
    return {
      recording: recordingNotes(recorder.delivery),
      delivery: deliveryNotes(recorder.delivery, previous?.delivery),
    };
  }, [recorder.delivery, previous]);

  /**
   * The transcript half, recomputed as the learner edits the text.
   *
   * IT RUNS IN BOTH MODES, on whatever words are on screen — typed on the
   * dialect, transcribed-then-editable on the bridge. The rate it produces is
   * honest either way, because syllables come from the text the learner stands
   * behind and every duration comes from the signal this device measured.
   *
   * What differs between the modes is not this computation, it is who wrote
   * the text; §7 is about that and nothing else.
   */
  const spokenMeasures = useMemo(() => {
    if (!recorder.delivery || !said.trim()) return null;
    return measureSpoken(recorder.delivery, said, display.speechRule, display.fillers);
  }, [recorder.delivery, said, display]);

  /** Read back out of the store, so the effect below needs no state of its own. */
  const kept = takeId !== null && takes.some((take) => take.id === takeId);

  /**
   * Keep the take as soon as it is measured, before a word is written.
   *
   * The comparison with last time is the reason: a learner who records, reads
   * the numbers and closes the tab has still produced the datum that makes
   * tomorrow's take mean something. Waiting for them to finish the whole
   * exercise would throw most of those away.
   *
   * An effect, because writing to storage mid-render re-enters React from
   * inside its own render. It sets no React state at all — the id comes from
   * the recorder and "have I kept this one" is read back out of the store —
   * so there is no cascading render to guard against. `said` and the
   * suggestion are cleared in the handler that starts a new take instead,
   * which is also when a person expects the previous one to go.
   */
  /** What every stored row of this take carries besides the words: what it was for. */
  const { task, ladder: ladderTag, setMeaning, fresh, shorter } = plan;
  const stamp = useMemo(
    () => ({
      roundId: roundId ?? null,
      topicId: topicId ?? null,
      ...(about ? { about } : {}),
      variety: varietyId,
      taskId: task.id,
      ...(ladderTag ? { ladder: ladderTag } : {}),
    }),
    [roundId, topicId, about, varietyId, task.id, ladderTag],
  );

  useEffect(() => {
    if (recorder.state !== "done" || !recorder.delivery || !takeId || kept) return;
    keep({ id: takeId, at: new Date().toISOString(), delivery: recorder.delivery, said: "", ...stamp });
  }, [recorder.state, recorder.delivery, takeId, kept, keep, stamp]);

  const saveSaid = useCallback(
    (text: string, meaning?: Meaning | null) => {
      setSaid(text);
      if (!takeId || !recorder.delivery) return;
      keep({ id: takeId, at: new Date().toISOString(), delivery: recorder.delivery, said: text.slice(0, MAX_SAID_LENGTH), ...stamp, ...(meaning ? { meaning } : {}) });
    },
    [takeId, recorder.delivery, keep, stamp],
  );

  const heard = useHeard({ audio: recorder.audio, takeId, transcribes, varietyId, delivery: recorder.delivery, dropAudio: recorder.dropAudio, saveSaid });
  const { spoke, clearHeard } = heard;

  const spokenFeedback = useMemo(() => {
    if (!recorder.delivery || !spokenMeasures) return [];
    return spokenNotes(recorder.delivery, spokenMeasures, spoke);
  }, [recorder.delivery, spokenMeasures, spoke]);

  const ask = useCallback(async () => {
    const text = said.trim();
    if (!text || asking) return;
    setAsking(true);
    setAskedOnce(true);
    setAsked(null);
    try {
      const res = await fetch("/api/speaking/take", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          said: text,
          variety: varietyId,
          locale,
          byok: byok.config,
          correction: voice.settings.correction,
          // The id only: the route finds the task in the packs itself.
          ...(task.kind === "say" ? { task: task.id } : {}),
        }),
      });
      // A refusal is not an empty answer. The limit and a server error each
      // get their own sentence; before, both read as "nothing to add".
      if (!res.ok) {
        setSuggestion(null);
        setAsked(askOutcome(res.status, null, res.headers.get("x-heidi-limit")));
        return;
      }
      const data = (await res.json()) as { language?: Note[]; suggestion?: Suggestion | null; meaning?: unknown };
      setAsked(askOutcome(res.status, data));
      setLanguage(Array.isArray(data.language) ? data.language : []);
      setSuggestion(data.suggestion ?? null);
      // Whether the meaning got across, kept with the take. Checked again
      // here: what a route returns is still somebody else's data.
      const read = decodeMeaning(data.meaning);
      // Held to the task's own points here too: a missing point is one of them or nothing.
      const verdict = read && { ...read, missing: read.missing.filter((m) => task.points.includes(m)) };
      setMeaning(verdict);
      if (verdict) saveSaid(text, verdict);
    } catch {
      // The measurements are already on screen and were computed on this
      // device. One missing opinion is not a failure of the exercise, but
      // the learner pressed a button and is told it did not get through.
      setSuggestion(null);
      setAsked(askOutcome(null, null));
    } finally {
      setAsking(false);
    }
  }, [said, asking, varietyId, locale, byok.config, voice.settings.correction, task, setMeaning, saveSaid]);

  /** Everything the last take put on screen, cleared in one place. */
  const clearTake = useCallback(() => {
    setSaid("");
    setSuggestion(null);
    setLanguage([]);
    setAskedOnce(false);
    setAsked(null);
    setMeaning(null);
    clearHeard();
  }, [clearHeard, setMeaning]);

  /**
   * Start a take, clearing whatever the last one left on screen.
   *
   * One press, not two: "Again" used to reset to idle and wait for a second
   * press on the same button, which reads as the button having failed. The
   * previous take is already kept by the time this runs, so nothing is lost by
   * clearing the text here.
   */
  const beginTake = useCallback(() => {
    clearTake();
    // A new run of the ladder: the first step's limit is this take's limit.
    void recorder.start(fresh().limitSeconds);
  }, [recorder, clearTake, fresh]);

  /** The same again, on the ladder's next, shorter step. */
  const beginShorter = useCallback(() => {
    const tag = shorter();
    if (!tag) return;
    clearTake();
    void recorder.start(tag.limitSeconds);
  }, [recorder, clearTake, shorter]);

  /**
   * Can this browser record?
   *
   * `recordingSupported()` reads `window`, so calling it directly makes this a
   * server/client branch: the server renders the button disabled with "this
   * browser cannot record" underneath, the client renders it enabled, and
   * React throws the server HTML away with a hydration error. Measured on the
   * real page before this was wrapped.
   *
   * `useClientValue` is the house answer, already used by `useStorageReady`.
   * The server value is `true` — optimistic on purpose, because assuming
   * support and withdrawing it on a browser that lacks it shows the working
   * control to everybody who has one, while assuming the opposite would flash
   * a refusal at every visitor for one frame.
   */
  const supported = useClientValue(recordingSupported, true);

  /**
   * Numbers in the reader's own notation.
   *
   * Every figure and every interpolated note rendered `4.6` in all seven
   * languages, because a JS number stringifies with a dot and nothing asked.
   * Three of the seven do not write it that way — French, Romansh and Russian
   * all use a comma — so a French reader met "4.6 secondes" in a product whose
   * whole argument is that it gets the local details right.
   *
   * `LOCALE_TAGS` is already the SSOT for this: it carries the Swiss variants
   * (`de-CH`, `fr-CH`, `it-CH`) that `<html lang>` uses, and Swiss German
   * genuinely does write `4.6` — so this is not "add commas", it is "ask the
   * locale", and the two Swiss cases keep the dot for a reason rather than by
   * accident.
   *
   * Deterministic given the tag, so the server pass and the client pass agree
   * and there is no hydration mismatch. `technology/page.tsx` already formats
   * this way.
   */
  const nf = useMemo(
    () => new Intl.NumberFormat(LOCALE_TAGS[locale], { maximumFractionDigits: 2 }),
    [locale],
  );
  const num = useCallback((n: number) => nf.format(n), [nf]);

  const busy = recorder.state === "asking" || recorder.state === "measuring";

  return {
    varieties, varietyId, setVarietyId, transcribes, recorder, takes, ready, forget,
    said, saveSaid, asking, suggestion, language, askedOnce, asked, ask, clearTake, beginTake, beginShorter,
    feedback, spokenMeasures, spokenFeedback, supported, num, busy,
    hearing: heard.hearing, heardFailed: heard.heardFailed, unreadable: heard.unreadable, grammar: heard.grammar, hesitated: heard.hesitated,
    grammarWhy: heard.grammarWhy, unsure: heard.unsure, variety,
  };
}

export type TakeState = ReturnType<typeof useTake>;
