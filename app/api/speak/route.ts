import { serverVoiceConfigured, synthesize } from "../../../lib/voice/server-tts.ts";
import { allow, speak as speakLimit, tooMany } from "../../../lib/domain/limits.ts";
import { chargeVoice, releaseVoice, voiceAccess } from "../../../lib/voice/voice-cap.ts";

// Relative `.ts` imports, not the `@/*` alias: the node test runner resolves
// neither, the same reason as `app/api/check/route.ts`.

export const dynamic = "force-dynamic";

/** One spoken answer, generously; past this nobody is listening, they are reading. */
const MAX_CHARS = 600;
/** The same line twice is one call. Bounded, so memory cannot grow with traffic. */
const CACHE_LIMIT = 200;
const cache = new Map<string, Uint8Array>();

/**
 * GET — whether the server can read to THIS person, so the page can offer it.
 * The server voice is a pass holder's (`lib/voice/voice-cap.ts`); everybody
 * else is read to by their own browser, so for them it is not offered.
 */
export async function GET(request: Request) {
  const available = serverVoiceConfigured() && (await voiceAccess(request)).ok;
  return Response.json({ available }, { headers: { "Cache-Control": "private, no-store" } });
}

/** POST { text } — the line as a WAV file; 403 without a pass, 429 when the period's voice is spent, 503 when no voice answered. Each says `fallback: "browser"`. */
export async function POST(request: Request) {
  const allowed = await allow(speakLimit, request, "speak");
  if (!allowed.allowed) return tooMany(allowed);
  if (!serverVoiceConfigured()) return Response.json({ error: "no server voice here", fallback: "browser" }, { status: 503 });

  const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) return Response.json({ error: "nothing to read" }, { status: 400 });
  if (text.length > MAX_CHARS) return Response.json({ error: "too long to read aloud" }, { status: 413 });

  // Only a pass holder is read to by the server. A line already in the cache
  // costs nothing, so it is served even when the allowance is spent; new
  // audio is made only inside it, and charged by its length.
  const cached = cache.get(text);
  // New audio is also held on the plan's franc meter before the voice is asked (`voice-cap.ts`, `reserve`).
  const access = await voiceAccess(request, { reserve: !cached });
  if (!access.ok && !(cached && access.reason === "spent")) {
    return access.reason === "spent"
      ? Response.json({ error: "this period's server voice is used up", limit: "voice", fallback: "browser" }, { status: 429 })
      : Response.json({ error: "the server voice is part of a pass", fallback: "browser" }, { status: access.reason === "no-pass" ? 403 : 503 });
  }

  let wav = cached;
  if (!wav) {
    wav = (await synthesize(text)) ?? undefined;
    if (!wav) {
      await releaseVoice(access);
      return Response.json({ error: "no voice answered", fallback: "browser" }, { status: 503 });
    }
    if (access.ok) await chargeVoice(access, wav);
    if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value as string);
    cache.set(text, wav);
  }
  return new Response(wav as BodyInit, {
    headers: { "Content-Type": "audio/wav", "Cache-Control": "private, max-age=86400" },
  });
}
