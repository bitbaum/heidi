import { transcribe, createHealthTracker, ChainExhaustedError } from "@bitbaum/ai-kit";
import { packOf } from "@/lib/variety/active";
import { routeCourse } from "@/lib/course/route";
import { checkGrammar, isFaithfulRendering, markerVerdict, mayJudgeForm } from "@bitbaum/speechkit";
import { confidenceOf, looksLikeSilence, machineUnsure } from "@/lib/domain/chat/transcription";
import { speechChain, speechConfigured, withSegments } from "@/lib/domain/model/speech";
import { redact } from "@/lib/domain/model/byok";
import { allow, speakingTake, tooMany } from "@/lib/domain/limits";
import { MAX_SAID_LENGTH } from "@/lib/domain/speaking/take";
import { grammarSkipped, spokenVarieties, type SpokenVarietyId } from "@/lib/domain/speaking/varieties";
import { dictationGate } from "../../../../lib/domain/dictation-cap.ts";
import { readAudioUpload } from "../../../../lib/http/audio-upload.ts";

export const dynamic = "force-dynamic";

/**
 * Transcribe a spoken take — but only in a variety whose recogniser returns
 * what was actually said.
 *
 * THIS ROUTE IS THE ANSWER TO "WHY DO I HAVE TO TYPE OUT MY OWN SENTENCE".
 *
 * The honest answer, for Zurich German, is §7: no recogniser returns it.
 * Whisper answers Swiss German at a published 25.6% WER and answers it in
 * STANDARD German — it translates the dialect away, which is the one piece of
 * information the learner came for. `evidence.ts` states that as a rule rather
 * than as a fact about Swiss German, and `isFaithfulRendering` is the rule's
 * name.
 *
 * What nothing had noticed is that the SAME rule, applied to the same pack,
 * says yes to the bridge. `packs/gsw-zh.ts` has declared
 * `bridgeRecognition: { available: true, returnsSpokenVariety: true, wer: … }`
 * all along: Standard German recognition returns Standard German, its rate (3.7 %, measured 2026-12-17) is well
 * inside `FORM_JUDGEMENT_MAX_WER`, and Zurich is diglossic — the German spoken
 * at a doctor's desk, a Verwaltung counter or an insurer's phone line is Swiss
 * Standard German, and §9 already makes producing it a product output. So for
 * half of what a learner here actually has to say out loud, the machine may
 * transcribe, and the learner never needed to type.
 *
 * Nothing in this file names a language. It asks
 * `lib/domain/speaking/varieties.ts`, which asks the pack. A pack whose TARGET
 * recogniser becomes faithful — the Swiss dialect-preserving vendors in
 * `lib/research/language-tech.ts`, the day somebody tests one — starts serving
 * the dialect here with no edit to this route, which is the property the whole
 * `lib/variety` discipline exists to buy.
 *
 * THE AUDIO IS NOT STORED. It exists for the length of one request, the same
 * deal `/api/transcribe` makes. What IS different from the dialect half is
 * honest and has to be said on screen rather than buried here: signal-only
 * practice never sends the recording anywhere, and this sends it to a vendor.
 * That is why the mode is a CHOICE the learner makes per take, not a default
 * that quietly upgrades them.
 */

/** One take, generously. Past this it is not a take, it is a podcast. */
const MAX_BYTES = 8 * 1024 * 1024;

/** Per LINK, so a stalled vendor costs one budget rather than the request. */
const TIMEOUT_MS = 30_000;

/** Its own tracker, so a future health page can tell takes from dictation. */
export const takeSpeechHealth = createHealthTracker();

function bad(error: string, status: number, operator = false) {
  return Response.json({ error, operator }, { status });
}

export async function POST(request: Request) {
  const limit = await allow(speakingTake, request, "speaking-transcribe");
  if (!limit.allowed) return tooMany(limit);

  if (!speechConfigured()) return bad("transcription is not configured", 503, true);

  // The same clip allowance as dictation: both send audio to the same vendor.
  const capped = await dictationGate(request);
  if (capped) return capped;

  // Bounded before and after it is read (`readAudioUpload`).
  const upload = await readAudioUpload(request, MAX_BYTES);
  if (!upload.ok) return bad(upload.error, upload.status);
  const { audio, form } = upload;

  /**
   * WHICH VARIETY, AND THE REFUSAL IF IT IS THE WRONG ONE.
   *
   * The browser asks for a variety by id; the pack decides whether it may be
   * transcribed. A client that asks for the dialect gets 409 and the reason,
   * not a transcript — because the transcript it would get back is Standard
   * German wearing the learner's sentence, and showing that under "what you
   * said" is a false statement in the one place they cannot check it.
   */
  const askedFor = form.get("variety");
  // The request's course decides (A06): its varieties, and its recogniser's markers below.
  const pack = packOf(routeCourse(request));
  const available = spokenVarieties(pack);
  const chosen = available.find((v) => v.id === (askedFor as SpokenVarietyId));

  if (!chosen) return bad("no such practice variety", 400);
  if (!chosen.recognition || !isFaithfulRendering(chosen.recognition)) {
    return bad("this variety is not transcribed — see §7", 409);
  }

  try {
    const result = await transcribe({
      audio,
      filename: "take.webm",
      // The variety's own recognition language, from the pack. Naming it is
      // worth real accuracy on a short clip, where there is too little audio
      // to detect it from — and getting it wrong returns a fluent, confident
      // sentence in the wrong language.
      language: chosen.recognitionLang,
      // The course's recogniser first (`SpeechProfile.recogniser`): the one
      // measured to make fewer errors on it, where anybody measured.
      chain: speechChain(pack.speech.recogniser),
      health: takeSpeechHealth,
      timeoutMs: TIMEOUT_MS,
      signal: request.signal,
      // Word timings, for speech rate and length of run. Only this route asks:
      // dictation needs the text and nothing else.
      words: true,
      // And the segments, for the recogniser's own confidence (below).
      fetchImpl: withSegments(),
    });

    // Whisper never answers "silence" — it answers with the likeliest sentence
    // given no evidence, which in German is a subtitle credit. Returning that
    // would hand somebody a sentence they never said and then measure it.
    const said = result.text.trim();
    const text = looksLikeSilence(said) ? "" : said.slice(0, MAX_SAID_LENGTH);
    // The recogniser's own doubt about its words (`machineUnsure`). Said on
    // screen, and it stops the words being judged below: a grammar finding
    // in a sentence the machine was not sure of is likely about its guess.
    const unsure = text !== "" && machineUnsure(confidenceOf(result.raw));

    /**
     * AND THEN CHECK THE VENDOR'S WORK.
     *
     * `dialect-marker.ts` settles, from the response itself, the question a
     * vendor's sales page cannot: did the recogniser answer in the variety
     * that was spoken? Two things come out of running it on every take rather
     * than once in a lab:
     *
     *  - the learner spoke dialect while practising the bridge, which is a
     *    genuinely useful thing to be told and the commonest thing to do by
     *    accident in a diglossic place;
     *  - or the vendor translated, in which case the pack's
     *    `returnsSpokenVariety` is wrong and this is the evidence for editing
     *    it. Reported, never acted on automatically — see §3.
     */
    const markers = pack.speech.markers;
    const verdict = markers && text ? markerVerdict(text, markers) : null;

    /**
     * WHAT THE WORDS ADD, now that they are the learner's own.
     *
     * Not a second fluency computation. `lib/speech/spoken.ts` measures rate and
     * pauses on the device, from the signal (the better clock) and the text
     * (the only source of syllables), and two answers to one question from two
     * sources would sooner or later disagree on the same screen. What the
     * server adds is what the device cannot know:
     *
     *  - the per-word TIMINGS, so the page can name the word each long pause
     *    came before (`lib/speech/hesitation.ts`). The page, not this route,
     *    does the join: the pauses themselves come from the device's signal,
     *    because Whisper was observed stretching a word across a 1.8 s pause
     *    and leaving no gap to find.
     *  - GRAMMAR, from LanguageTool on our own box.
     *
     * Both are gated on `mayJudgeForm`, which is stricter than the
     * `isFaithfulRendering` that let this route transcribe at all: a faithful
     * but inaccurate recogniser may show you your text, but not correct it,
     * because too many of its words would be its own.
     *
     * Each is null when it could not be computed and the page says "not
     * checked" for null, and WHY (`grammarSkipped`): not checked for this
     * language, the machine unsure of its words, or the checker not
     * answering are three different facts, and one sentence for all three
     * told a French learner the checker was down on the day it was never
     * going to run. A vendor that ignored the timing request, or a checker
     * that is down, never turns into an empty list — that would read as "you
     * did not hesitate" or "your grammar was fine" on the day we did not look.
     */
    const formsJudged = text !== "" && !unsure && !!chosen.recognition && mayJudgeForm(chosen.recognition);

    const words = formsJudged && result.words ? result.words : null;
    const grammar = formsJudged && chosen.grammarCode ? await checkGrammar(text, chosen.grammarCode, { url: process.env.LANGUAGETOOL_URL }) : null;

    return Response.json({
      text,
      variety: chosen.id,
      // "target" here means the learner used dialect forms. On a bridge take
      // that is a fact about them; the page has the sentence for it.
      spoke: verdict?.variety ?? "unclear",
      words,
      grammar,
      grammarSkipped: text === "" ? null : grammarSkipped(chosen, { unsure, checked: grammar !== null }),
      unsure,
    });
  } catch (error) {
    const detail =
      error instanceof ChainExhaustedError
        ? error.failures.map((f) => f.message).join(" | ")
        : error instanceof Error
          ? error.message
          : String(error);
    console.warn("[heidi/speaking-transcribe]", redact(detail));
    return bad("transcription is not available right now", 502, true);
  }
}
