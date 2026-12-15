import type { Run } from "../../db/run.ts";
import { RECORDING_TYPES } from "../review/recordings.ts";
import { both, EARLY_REPLIES, EXCHANGE_MESSAGE_RETENTION_MS, isClientId, lineOf, sides, type PrivateLine } from "./service.ts";
import * as store from "./store.ts";
import { VOICE_NOTE_MAX_BYTES, VOICE_NOTE_MAX_MS, VOICE_NOTE_MIN_MS, VOICE_NOTE_RETENTION_MS, voiceFlag, voiceOf } from "./voice-note.ts";

/**
 * Voice notes in a private exchange conversation: sending one and hearing
 * one. The rule they keep is `voice-note.ts`; who may take part is the same
 * as for a line of words (`service.ts`, `send` and `read`), asked again on
 * every request.
 */
export type VoiceSendResult =
  | { ok: true; line: PrivateLine }
  | { ok: false; error: "gone" | "suspended" | "early" | "type" | "length" | "size" };

export async function sendVoice(
  run: Run,
  actorId: string,
  id: unknown,
  note: { mime: unknown; audio: Uint8Array; durationMs: unknown; clientId?: unknown },
  now: number,
): Promise<VoiceSendResult> {
  const s = await sides(run, id, actorId);
  if (!s) return { ok: false, error: "gone" };
  const mime = typeof note.mime === "string" ? note.mime.split(";")[0]!.trim().toLowerCase() : "";
  if (!(RECORDING_TYPES as readonly string[]).includes(mime)) return { ok: false, error: "type" };
  if (note.audio.byteLength === 0 || note.audio.byteLength > VOICE_NOTE_MAX_BYTES) return { ok: false, error: "size" };
  const durationMs = Number(note.durationMs);
  if (!Number.isFinite(durationMs) || durationMs < VOICE_NOTE_MIN_MS || durationMs > VOICE_NOTE_MAX_MS + 1_000) return { ok: false, error: "length" };

  const { mine, theirs, apart } = await both(run, actorId, s.otherId, now);
  if (!mine || !mine.adult) return { ok: false, error: "gone" };
  if (!store.inGoodStanding(mine)) return { ok: false, error: "suspended" };
  if (!store.inGoodStanding(theirs) || apart) return { ok: false, error: "gone" };
  // Audio passes neither the tone gate nor the contact filter: only once the other person has answered.
  if ((await store.linesBy(run, s.c.id, s.otherId, EARLY_REPLIES)) < EARLY_REPLIES) return { ok: false, error: "early" };

  const clientId = isClientId(note.clientId) ? note.clientId : null;
  const already = clientId ? await store.byClientId(run, s.c.id, clientId) : null;
  if (already) return already.authorId === actorId && voiceOf(already.flags) !== null ? { ok: true, line: lineOf(already, actorId, new Map(), await store.voiceKept(run, s.c.id, [already.seq])) } : { ok: false, error: "gone" };

  await store.purgeIdle(run, now - EXCHANGE_MESSAGE_RETENTION_MS);
  await store.purgeVoice(run, now - VOICE_NOTE_RETENTION_MS);
  const flags = voiceFlag(durationMs);
  const seq = await store.append(run, s.c.id, actorId, "", flags, now, clientId);
  if (seq === null) return { ok: false, error: "gone" };
  await store.saveVoice(run, s.c.id, seq, actorId, { mime, audio: note.audio, durationMs }, now);
  await store.markRead(run, s.c.id, actorId, seq, now);
  const message: store.Message = { seq, authorId: actorId, body: "", flags, createdAt: now, clientId };
  return { ok: true, line: lineOf(message, actorId, new Map(), new Map([[seq, mime]])) };
}

/**
 * The audio of one voice note, for one of the two people of its conversation
 * and nobody else: the same check as reading the conversation (standing, no
 * block or report between them), and not a line the reader cleared or took
 * off their own screen. Null otherwise, and once the note has expired.
 */
export async function voiceAudio(run: Run, actorId: string, id: unknown, seq: unknown, now: number): Promise<{ mime: string; audio: Uint8Array } | null> {
  if (!Number.isInteger(seq) || (seq as number) < 1) return null;
  const s = await sides(run, id, actorId);
  if (!s) return null;
  const { mine, theirs, apart } = await both(run, actorId, s.otherId, now);
  if (!store.inGoodStanding(mine) || !store.inGoodStanding(theirs) || apart) return null;
  const marks = await store.readState(run, s.c.id, actorId);
  if ((seq as number) <= marks.clearedSeq || marks.hidden.includes(seq as number)) return null;
  const found = await store.voiceAt(run, s.c.id, seq as number);
  return found ? { mime: found.mime, audio: found.audio } : null;
}
