import { stammtischSay } from "../../../../../../../lib/domain/limits.ts";
import { exchangeGate, failed, PRIVATE, refuse, who } from "../../../../../../../lib/domain/exchange/http.ts";
import { isConversationId } from "../../../../../../../lib/domain/exchange/store.ts";
import { VOICE_NOTE_MAX_BYTES } from "../../../../../../../lib/domain/exchange/voice-note.ts";
import { readAudioUpload } from "../../../../../../../lib/http/audio-upload.ts";

export const dynamic = "force-dynamic";

/**
 * POST a form `{ audio, durationMs, clientId? }`: send a voice note
 * (`exchange/voice-note.ts` for the rule, `voice.ts` for the checks).
 *   200 `{ status: "sent", line }` · 400 `type` | `length` · 413 `size`
 *   404 `gone` · 403 `suspended` · 409 `early` (the other person has not answered yet)
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const off = await exchangeGate();
  if (off) return off;
  const { id } = await params;
  if (!isConversationId(id)) return refuse("gone", 404);
  const me = await who(request, stammtischSay, "stammtisch-say");
  if (me instanceof Response) return me;
  const upload = await readAudioUpload(request, VOICE_NOTE_MAX_BYTES);
  if (!upload.ok) return refuse(upload.status === 413 ? "size" : "type", upload.status);
  try {
    const [{ run }, { sendVoice }] = await Promise.all([import("../../../../../../../lib/db/run.ts"), import("../../../../../../../lib/domain/exchange/voice.ts")]);
    const result = await sendVoice(
      run,
      me.actorId,
      id,
      { mime: upload.audio.type, audio: new Uint8Array(await upload.audio.arrayBuffer()), durationMs: Number(upload.form.get("durationMs")), clientId: upload.form.get("clientId") },
      Date.now(),
    );
    if (result.ok) return Response.json({ status: "sent", line: result.line }, { headers: PRIVATE });
    const status = { gone: 404, suspended: 403, early: 409, type: 400, length: 400, size: 413 }[result.error];
    return refuse(result.error, status);
  } catch (error) {
    return failed("voice", error);
  }
}
