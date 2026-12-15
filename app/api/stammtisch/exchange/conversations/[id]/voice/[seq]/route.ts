import { transcribe, createHealthTracker, ChainExhaustedError } from "@bitbaum/ai-kit";
import { allow, dictation, exchangeRead, tooMany } from "../../../../../../../../lib/domain/limits.ts";
import { exchangeGate, failed, PRIVATE, refuse, who } from "../../../../../../../../lib/domain/exchange/http.ts";
import { isConversationId } from "../../../../../../../../lib/domain/exchange/store.ts";

export const dynamic = "force-dynamic";

/** Per link, as `/api/transcribe`. */
const TIMEOUT_MS = 20_000;
const speechHealth = createHealthTracker();

async function audioFor(request: Request, params: Promise<{ id: string; seq: string }>) {
  const off = await exchangeGate();
  if (off) return off;
  const { id, seq } = await params;
  if (!isConversationId(id)) return refuse("gone", 404);
  const me = await who(request, exchangeRead, "exchange-read");
  if (me instanceof Response) return me;
  const [{ run }, { voiceAudio }] = await Promise.all([import("../../../../../../../../lib/db/run.ts"), import("../../../../../../../../lib/domain/exchange/voice.ts")]);
  return (await voiceAudio(run, me.actorId, id, Number(seq), Date.now())) ?? refuse("gone", 404);
}

/**
 * GET: the audio of one voice note, for the two people of the conversation
 * only (`voice.ts`, `voiceAudio`). Never cached anywhere on the way.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string; seq: string }> }) {
  try {
    const found = await audioFor(request, params);
    if (found instanceof Response) return found;
    return new Response(found.audio as BodyInit, { headers: { ...PRIVATE, "content-type": found.mime, "content-length": String(found.audio.byteLength), "x-content-type-options": "nosniff" } });
  } catch (error) {
    return failed("voice-read", error);
  }
}

/**
 * POST: the words of one voice note, ONLY because the listener tapped for
 * them. The recording goes once to the transcription vendor; the text comes
 * back to this listener alone and is stored nowhere. It is the machine's
 * interpretation, and the messenger labels it so.
 *   200 `{ text }` (empty: nothing it could make out) · 404 `gone` · 503 `unavailable`
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string; seq: string }> }) {
  const limit = await allow(dictation, request, "dictation");
  if (!limit.allowed) return tooMany(limit);
  const { speechChain, speechConfigured } = await import("../../../../../../../../lib/domain/model/speech.ts");
  if (!speechConfigured()) return refuse("unavailable", 503);
  const { dictationGate } = await import("../../../../../../../../lib/domain/dictation-cap.ts");
  const capped = await dictationGate(request);
  if (capped) return capped;
  let found: { mime: string; audio: Uint8Array } | Response;
  try {
    found = await audioFor(request, params);
  } catch (error) {
    return failed("voice-text", error);
  }
  if (found instanceof Response) return found;
  try {
    const result = await transcribe({
      audio: new Blob([found.audio as BlobPart], { type: found.mime }),
      filename: found.mime === "audio/mp4" ? "note.m4a" : found.mime === "audio/ogg" ? "note.ogg" : "note.webm",
      chain: speechChain(),
      health: speechHealth,
      timeoutMs: TIMEOUT_MS,
      signal: request.signal,
    });
    const { looksLikeSilence } = await import("../../../../../../../../lib/domain/chat/transcription.ts");
    const said = result.text.trim();
    return Response.json({ text: looksLikeSilence(said) ? "" : said }, { headers: PRIVATE });
  } catch (error) {
    const { redact } = await import("../../../../../../../../lib/domain/model/byok.ts");
    const detail = error instanceof ChainExhaustedError ? error.failures.map((f) => f.message).join(" | ") : error instanceof Error ? error.message : String(error);
    console.warn("[exchange/voice-text]", redact(detail));
    return refuse("unavailable", 503);
  }
}
