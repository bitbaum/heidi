import { declaresTooLarge } from "./body-size.ts";

/**
 * An uploaded recording, read and bounded: the first thing both transcription
 * routes do, and the part that was copied between them line for line.
 *
 * Three refusals, in the order that costs least:
 *
 *   413 before reading, when the request DECLARES more than the limit, so an
 *       oversized upload is not buffered just to be refused
 *   400 when the body is not a form, or has no audio in it
 *   413 when the audio itself is over the limit (a declared length can lie)
 *
 * The messages are for a developer reading the network tab; the pages show
 * their own sentence in the reader's language for each status.
 */
export type AudioUpload =
  | { ok: true; audio: Blob; form: FormData }
  | { ok: false; error: string; status: 400 | 413 };

const TOO_LONG = { ok: false, error: "that recording is too long", status: 413 } as const;
const NO_AUDIO = { ok: false, error: "expected an audio upload", status: 400 } as const;

export async function readAudioUpload(request: Request, maxBytes: number, field = "audio"): Promise<AudioUpload> {
  if (declaresTooLarge(request, maxBytes)) return TOO_LONG;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NO_AUDIO;
  }

  const audio = form.get(field);
  if (!(audio instanceof Blob) || audio.size === 0) return NO_AUDIO;
  if (audio.size > maxBytes) return TOO_LONG;
  return { ok: true, audio, form };
}
