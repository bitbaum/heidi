import type { Link } from "@bitbaum/ai-kit";

/**
 * Where dictation goes, and in what order.
 *
 * A chain rather than a vendor, which is the whole change. The route used to
 * be one `fetch` at one host with one key: when Groq had a bad minute,
 * dictation was simply broken, and the only signal was a 502 that said
 * "not available right now" to everybody until somebody looked at a log.
 *
 * NOT the chat chain. Those models answer questions; these transcribe audio,
 * and pointing one at the other's endpoint produces a 404 per link and a
 * confident report that every vendor is down. The lists are separate because
 * the capabilities are.
 *
 * Two models at one vendor is a smaller fallback than two vendors, and it is
 * the honest extent of what heidi has a key for. It still covers the common
 * case — a single model rotted or briefly overloaded — and adding a second
 * vendor is a change to this array and nothing else.
 */

const GROQ = {
  id: "groq",
  baseUrl: "https://api.groq.com/openai/v1",
  keyEnv: "GROQ_API_KEY",
  // The order here is the recognisers' NAMES (`recogniserName`), not the
  // order they are tried in: `speechChain` picks that per course.
  models: ["whisper-large-v3-turbo", "whisper-large-v3"],
  // Transcription is billed by audio seconds, not tokens, so it draws on no
  // part of the token pool that fair-share rations. Claiming capacity here
  // would hand out shares of a budget this work never spends.
  dailyTokens: 0,
} as const;

/**
 * Which recogniser a course's speech goes to first (`SpeechProfile.recogniser`
 * in the pack).
 *
 *   fast      the smaller model first: dictation, where the learner speaks a
 *             language they already have, and any course nobody measured.
 *   accurate  the full model first, for a course where it was measured to
 *             make fewer errors (`lib/speech/measured.json`). The price stays
 *             negligible: USD 0.111 against 0.04 an audio hour (Groq's
 *             published prices), each request billed at least ten seconds.
 */
export type RecogniserLead = "fast" | "accurate";

/**
 * The links to try, in order: both recognisers, the course's lead first and
 * the other as its fallback when the first rots or is overloaded.
 */
export function speechChain(lead: RecogniserLead = "fast"): Link[] {
  const order = lead === "accurate" ? [...GROQ.models].reverse() : [...GROQ.models];
  return order.map((model) => ({ provider: { ...GROQ, models: [...GROQ.models] }, model }));
}

/**
 * A recogniser's name in a measurement (`lib/speech/measured.json`): its
 * vendor and its place in the vendor's list, never the model, so a committed
 * figure names no model and means the same whichever lead a course takes.
 */
export function recogniserName(link: Link): string {
  return `${link.provider.id}#${link.provider.models.indexOf(link.model) + 1}`;
}

/**
 * Whether this deployment can transcribe at all.
 *
 * Takes a plain lookup rather than `NodeJS.ProcessEnv`: it reads one key, and
 * Next declares `NODE_ENV` required on that type, so every caller in a test
 * would have to invent one to ask a question that does not involve it.
 */
export function speechConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return Boolean(env[GROQ.keyEnv]?.trim());
}

/**
 * A `fetch` for ai-kit's `transcribe` that also asks for Whisper's SEGMENTS.
 *
 * Each segment carries the recogniser's own confidence (`avg_logprob`,
 * `no_speech_prob`), which is how a route can say "the machine was unsure"
 * (`lib/domain/chat/transcription.ts`). ai-kit asks for plain JSON, or for
 * word timings alone, and Groq then answers `segments: null` (seen in a
 * word-timed answer, 2026-12-17). So this turns the form into `verbose_json`
 * with segment granularity, beside the word granularity when the caller
 * asked for words. Same audio, same price: the vendor bills audio seconds,
 * not the size of the answer.
 */
export function withSegments(fetchImpl: typeof fetch = globalThis.fetch): typeof fetch {
  return (input, init) => {
    const body = init?.body;
    if (body instanceof FormData) {
      body.set("response_format", "verbose_json");
      if (!body.getAll("timestamp_granularities[]").includes("segment")) body.append("timestamp_granularities[]", "segment");
    }
    return fetchImpl(input, init);
  };
}
