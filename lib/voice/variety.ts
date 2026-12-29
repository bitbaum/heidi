/**
 * What a synthetic voice is actually speaking — the variety gate, for sound.
 *
 * WHY THIS EXISTS AT ALL. §6 built a deterministic gate over generated TEXT,
 * because a model asked for Zurich German returns Bernese forms fluently and
 * the learner cannot tell. Every word of that argument survives being read
 * aloud, and gets worse: a learner can at least stare at written text and look
 * a word up. Speech is gone the moment it is said.
 *
 * And the failure is not hypothetical. §7 of HEIDI.md records it as a
 * correction to our own published claims: MOST SPEECH SYNTHESIS SOLD AS
 * "SWISS GERMAN" IS SWISS STANDARD GERMAN — the written language, read aloud
 * in a Swiss accent. `de-CH` on a voice means the accent, not the dialect.
 * Hand that to somebody who came here to understand the lunch table and they
 * hear a Swiss-sounding newsreader, learn its rhythms, and are no better off.
 *
 * So the rule this module enforces, and the reason it is code rather than a
 * comment: A BROWSER VOICE IS NEVER DIALECT. Not "probably not" — never. No
 * platform ships a Züridütsch voice; `de-CH` on macOS, Windows and Android is
 * Standard German. Dialect can only come from a source that was verified to be
 * dialect, which today is a recorded human being and nothing else.
 *
 * The consequence is the point: when Heidi speaks, she can say what she is
 * speaking. "This is Swiss Standard German, not Zurich dialect" is a true
 * sentence that costs nothing and prevents a learner from spending a month
 * tuning their ear to the wrong thing.
 */

import { VARIETY } from "../variety/active.ts";
import type { VoiceRank } from "../variety/pack.ts";

/**
 * The shape of a `SpeechSynthesisVoice`, narrowed to what we read.
 *
 * Not the DOM type, so this module is pure and testable under `node:test`
 * with no browser and no jsdom — the same reason `speechConfigured` takes a
 * plain lookup rather than `NodeJS.ProcessEnv`.
 */
export type VoiceLike = {
  /** The human-readable name. Wildly inconsistent across platforms. */
  name: string;
  /** A BCP-47 tag: `de-CH`, `de_DE`, `de`. Inconsistent in case and separator. */
  lang: string;
  /** Installed on the device rather than fetched from the vendor's server. */
  localService?: boolean;
};

/** Platforms write `de_CH`, `de-ch` and `de-CH` for the same thing. */
function tag(lang: string): string {
  return lang.replace(/_/g, "-").toLowerCase();
}

/**
 * Which of the pack's voice ranks this voice falls under, best first, or -1
 * when the pack lists no language it speaks.
 *
 * WHICH LANGUAGES COUNT, and what each one really is, comes from the pack
 * (`speech.voices`). It was written here as two tags and two names, so a
 * build for another language would have gone on ranking the first one's
 * voices. Note what no pack entry can do for a variety without a real voice:
 * claim the variety itself. The claim is the pack's, and the Zurich pack has
 * none that says "dialect".
 */
function rankOf(voice: VoiceLike, ranks: readonly VoiceRank[]): number {
  const t = tag(voice.lang);
  return ranks.findIndex((r) => t === r.lang || t.startsWith(`${r.lang}-`));
}

/**
 * Pick the best voice available for reading the variety aloud, or nothing.
 *
 * NOTHING IS A REAL ANSWER and the callers must handle it. A device with no
 * voice for any language the pack lists exists — a stripped Linux build, a
 * locked-down kiosk — and reading the variety with an unrelated voice does
 * not produce an accent, it produces sounds that teach the wrong thing.
 * Saying "your device has no voice for this" is more useful than performing
 * one.
 *
 * The pack's order first, and `localService` breaks the tie: an on-device
 * voice speaks instantly and sends nothing anywhere, which is the same
 * reasoning that puts the browser's own recogniser ahead of the server in
 * dictation.
 */
export function pickVoice(
  voices: readonly VoiceLike[],
  ranks: readonly VoiceRank[] = VARIETY.speech.voices,
): VoiceLike | null {
  const usable = voices.filter((v) => rankOf(v, ranks) >= 0);
  if (usable.length === 0) return null;

  return [...usable].sort((a, b) => {
    const byVariety = rankOf(a, ranks) - rankOf(b, ranks);
    if (byVariety !== 0) return byVariety;
    const byLocal = Number(b.localService ?? false) - Number(a.localService ?? false);
    if (byLocal !== 0) return byLocal;
    return a.name.localeCompare(b.name, "en");
  })[0];
}

/**
 * What we are allowed to tell the learner about what they are about to hear.
 *
 * A dictionary key rather than a sentence, for the reason the whole product
 * keeps re-learning: a sentence written here arrives in English inside a
 * French page. The wordings live in the dictionaries (`voice.claim`);
 * which ONE is true is decided here, once, from the pack's rank for the voice
 * the audio came from. `NO_VOICE` is the engine's own: the control says so
 * instead of performing.
 */
export type VoiceClaim = string;

export const NO_VOICE: VoiceClaim = "none";

/** The claim of a voice that is the taught variety's own: `claim: "target"` in a pack's ranks (`read-aloud.ts` reads the same key). */
export const TARGET_VOICE: VoiceClaim = "target";

/**
 * Whether the voice behind this claim is borrowed from another language.
 *
 * The listen button adds a caveat under a line of the taught variety: «a
 * machine reading dialect spelling with a Standard German voice … never copy
 * how it sounds». That is true of a borrowed voice and of nothing else. It was
 * asked of every line that was heard at all, so a learner of Swiss French,
 * hearing French read by a French voice, was told a Standard German voice was
 * reading dialect (2026-12-29). A voice of the variety's own has no caveat,
 * and no voice has nothing to warn about.
 */
export function borrowedVoice(claim: VoiceClaim): boolean {
  return claim !== NO_VOICE && claim !== TARGET_VOICE;
}

export function claimFor(voice: VoiceLike | null, ranks: readonly VoiceRank[] = VARIETY.speech.voices): VoiceClaim {
  const rank = voice ? rankOf(voice, ranks) : -1;
  return rank < 0 ? NO_VOICE : ranks[rank]!.claim;
}

/** The sentence for a claim, from a dictionary's `voice.claim`; the "no voice" one when a key is missing. */
export function claimText(sentences: Readonly<Record<string, string>>, claim: VoiceClaim): string {
  return sentences[claim] ?? sentences[NO_VOICE] ?? "";
}

/**
 * The claim for audio that did not come from a voice on this device: the
 * least specific one the pack makes, because nothing more is known about it.
 */
export function weakestClaim(ranks: readonly VoiceRank[] = VARIETY.speech.voices): VoiceClaim {
  return ranks.at(-1)?.claim ?? NO_VOICE;
}

/**
 * Read from the PACK rather than written here.
 *
 * It was `"de-CH"`, a Swiss fact inside engine code — so a Lesya build would
 * have kept asking the synthesiser for Swiss German. §4's house rule is that
 * nothing outside `lib/variety/packs/` names one.
 */
export const SPEECH_LANG = VARIETY.speech.lang;
