"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { hesitations, usable, type Delivery, type GrammarFinding, type Hesitation, type TimedWord } from "@bitbaum/speechkit";
import type { GrammarSkipped, SpokenVarietyId } from "@/lib/domain/speaking/varieties";

const SKIPPED: readonly GrammarSkipped[] = ["language", "unsure", "down"];

/**
 * The bridge half of a take: the recording sent once to be transcribed, and
 * what came back — the words, where the learner hesitated, what the grammar
 * check found, and which variety the marker check heard.
 *
 * THE GATE LIVES HERE. The upload fires only for a take recorded in a
 * transcribing mode (`transcribes`), only when the recording is usable, and
 * once per take. `lib/domain/speaking/wired.test.ts` reads this file for it.
 */
export function useHeard({
  audio,
  takeId,
  transcribes,
  varietyId,
  delivery,
  dropAudio,
  saveSaid,
}: {
  audio: Blob | null;
  takeId: string | null;
  transcribes: boolean;
  varietyId: SpokenVarietyId;
  delivery: Delivery | null;
  dropAudio: () => void;
  saveSaid: (text: string) => void;
}) {
  /** Transcription state, for the bridge half only. */
  const [hearing, setHearing] = useState(false);
  const [heardFailed, setHeardFailed] = useState(false);
  /** What the marker check made of the transcript. See `dialect-marker.ts`. */
  const [spoke, setSpoke] = useState<"target" | "bridge" | "unclear" | undefined>(undefined);
  /**
   * What the server could add about a transcribed take. `undefined` = this
   * take was not transcribed, so there is nothing to say either way. `null` =
   * transcribed, but this part could not be checked, and the page SAYS so —
   * silence there would read as "no mistakes".
   */
  const [grammar, setGrammar] = useState<{ findings: GrammarFinding[]; total: number } | null | undefined>(
    undefined,
  );
  /** Why the grammar is null (`grammarSkipped`): each reason has its own sentence. */
  const [grammarWhy, setGrammarWhy] = useState<GrammarSkipped>("down");
  /** The recogniser said it was unsure of these words (`machineUnsure`). */
  const [unsure, setUnsure] = useState(false);
  const [timedWords, setTimedWords] = useState<TimedWord[] | null | undefined>(undefined);

  /**
   * Where the long pauses fell, named. The signal (this device) says where the
   * silences were; the transcript's timings say which word each one preceded.
   * See `lib/speech/hesitation.ts` for why neither can do it alone.
   */
  const hesitated = useMemo<Hesitation[] | null | undefined>(() => {
    if (timedWords === undefined) return undefined;
    if (timedWords === null || !delivery?.pauseSpans) return null;
    return hesitations(delivery.pauseSpans, timedWords);
  }, [timedWords, delivery]);

  /**
   * Send the recording to be transcribed, once, for the take that produced it.
   *
   * Guarded by a ref rather than by a piece of state because the guard must
   * hold WITHIN a render pass: two effects firing on the same commit would
   * both see `hearing === false` and both upload. The id of the take that was
   * last sent is the honest key — it survives a re-render and resets itself
   * when a new take starts.
   */
  const sentFor = useRef<string | null>(null);

  /**
   * A take this page has already decided it cannot read.
   *
   * Derived rather than stored: `usable()` is a pure function of the delivery,
   * and the delivery is on screen — so this is the same fact the measurements
   * are drawn from, not a second record of it that can fall out of step. It
   * reads as "no transcript arrived", which is exactly what happened and is
   * already the wording for that case.
   */
  const unreadable = Boolean(transcribes && delivery && !usable(delivery));

  useEffect(() => {
    if (!audio || !takeId || !transcribes) return;

    /**
     * A RECORDING WE ALREADY KNOW IS UNUSABLE IS NOT SENT.
     *
     * Measured, not reasoned about: `scripts/audit/speaking.mjs` drives this
     * page with Chrome's synthetic microphone, which emits a tone. The tone
     * came back from the transcriber as «Bis zum nächsten Mal.» — four words
     * nobody said, printed under "this is what we heard", counted into the
     * word total, and stored on the take.
     *
     * That is what a Whisper-family model does with audio containing no
     * speech: it does not return nothing, it returns something plausible. On a
     * phone in a corridor — the care setting this product is built for — a
     * take that caught nothing but room noise is not a rare case.
     *
     * The guard needs no new judgement, because the page already makes it.
     * `usable()` asks "is there enough here to say anything at all", and
     * `spokenNotes`, `deliveryNotes` and `recordingNotes` all return nothing
     * when the answer is no. The transcript was the one thing that ignored it
     * — so the product would suppress its own honest measurements of a
     * two-second false start and then print an invented sentence about it.
     *
     * NOT SENDING beats sending and hiding: no audio leaves the device for a
     * recording we have already decided we cannot read, which is a model call
     * saved and a smaller privacy claim to defend.
     *
     * AND IT IS DERIVED, NOT SET. `unreadable` below is computed in render
     * from the delivery, so this effect only does effect work — marking the
     * take as handled and releasing the blob. Setting state here instead
     * would be a cascading render, and the lint rule that says so was right:
     * "is this recording readable" is a fact about the delivery, available at
     * render, not an event to record.
     */
    if (delivery && !usable(delivery)) {
      sentFor.current = takeId;
      dropAudio();
      return;
    }

    if (sentFor.current === takeId) return;
    sentFor.current = takeId;

    const body = new FormData();
    body.set("audio", audio);
    body.set("variety", varietyId);

    setHearing(true);
    setHeardFailed(false);

    void (async () => {
      try {
        const res = await fetch("/api/speaking/transcribe", { method: "POST", body });
        const data = (await res.json()) as {
          text?: string;
          spoke?: string;
          grammar?: { findings?: GrammarFinding[]; total?: number } | null;
          grammarSkipped?: unknown;
          words?: TimedWord[] | null;
          unsure?: unknown;
        };
        const text = typeof data.text === "string" ? data.text : "";
        if (!res.ok || !text) {
          // No transcript is not a failed exercise: the measurements are on
          // screen and the learner can type the sentence, which is what the
          // dialect half asks of everybody anyway.
          setHeardFailed(true);
        } else {
          saveSaid(text);
          setGrammar(
            data.grammar && Array.isArray(data.grammar.findings)
              ? { findings: data.grammar.findings, total: data.grammar.total ?? data.grammar.findings.length }
              : null,
          );
          // A reason the route did not give reads as the checker not answering: never as "fine".
          setGrammarWhy(SKIPPED.find((why) => why === data.grammarSkipped) ?? "down");
          setUnsure(data.unsure === true);
          setTimedWords(Array.isArray(data.words) ? data.words : null);
          setSpoke(
            data.spoke === "target" || data.spoke === "bridge" || data.spoke === "unclear"
              ? data.spoke
              : undefined,
          );
        }
      } catch {
        setHeardFailed(true);
      } finally {
        setHearing(false);
        // The blob has done its one job. Dropping it here rather than leaving
        // it in state means a tab left open does not hold somebody's voice.
        dropAudio();
      }
    })();
  }, [audio, takeId, transcribes, varietyId, saveSaid, dropAudio, delivery]);

  /** Everything the last take's transcription put on screen, cleared in one place. */
  const clearHeard = useCallback(() => {
    setHeardFailed(false);
    setSpoke(undefined);
    setGrammar(undefined);
    setGrammarWhy("down");
    setUnsure(false);
    setTimedWords(undefined);
  }, []);

  return { hearing, heardFailed, spoke, grammar, grammarWhy, unsure, hesitated, unreadable, clearHeard };
}
