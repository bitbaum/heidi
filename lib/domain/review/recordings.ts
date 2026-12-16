import type { Run } from "../../db/run.ts";
import type { CourseId } from "../../course/registry.ts";
import { MAX_ORIGIN, readVia } from "./lines.ts";

/**
 * A native speaker says a line, and the recording comes to us (`line_recordings`
 * in the schema).
 *
 * WHY THIS EXISTS. §6 allows dialect audio from a recorded PERSON only, never
 * a device voice, and the listening lab has been "blocked on one native Zurich
 * speaker and an afternoon" since October. The afternoon was the obstacle: a
 * room, a date, a microphone. The people who read the lines for us already do
 * it from a link on their phone, one tap per line (`lines.ts`). So the same
 * screen asks one more thing of a line they have just accepted — say it once
 * — and nobody has to come anywhere. Each reader who does is another VOICE,
 * which is the thing §3 says buys understanding of the next speaker.
 *
 * WHAT KEEPS IT HONEST, AND SAFE FOR THE PERSON:
 *
 *   — a voice is personal data in a way a tap is not. Nothing is recorded
 *     without the reader pressing record on that line, and nothing is kept
 *     without `consent: true` in the request: the screen says, beside the
 *     button, that the recording may be played to learners on Heidi;
 *   — NOTHING IS PUBLISHED BY BEING SENT. A recording is `new` until a person
 *     in the back office has listened to it and approved it; only `approved`
 *     ones are ever served to anybody else;
 *   — the reader can take theirs back: the same browser id that sent it
 *     deletes it, bytes and row;
 *   — it is only offered on a line the reader ACCEPTED (`ok` or `other`). A
 *     line somebody calls wrong is not a line to record.
 *
 * THE BYTES ARE IN THE ROW. A take of one sentence is a few seconds of Opus,
 * some tens of kilobytes, capped below. The box has no object store wired to
 * this app, the nightly database backup then covers the recordings with no
 * second mechanism, and taking one back is one DELETE. If this ever grows
 * past sentences, that is the day to move the bytes, not before.
 *
 * ONE COURSE'S VOICE. A scene id names a moment, not a language
 * (`lib/course/readiness.ts`), so `handover` line 0 is a different sentence
 * in each course. Every function here takes the course, and a recording is
 * only ever saved, listed, offered or played for the course it was said in.
 */

export const RECORDING_STATUSES = ["new", "approved", "rejected"] as const;
export type RecordingStatus = (typeof RECORDING_STATUSES)[number];

/** One sentence, said once, with room for a slow speaker. */
export const MAX_RECORDING_MS = 20_000;
/** Shorter than this is a tap on the button, not a sentence. */
export const MIN_RECORDING_MS = 400;
/** 20 s of Opus at a generous 128 kbit/s is 320 kB; AAC from Safari sits near it. */
export const MAX_RECORDING_BYTES = 400 * 1024;

/** What a browser's recorder produces. The codec parameter is dropped. */
export const RECORDING_TYPES = ["audio/webm", "audio/mp4", "audio/ogg"] as const;
export type RecordingType = (typeof RECORDING_TYPES)[number];

export function readRecordingType(raw: unknown): RecordingType | null {
  if (typeof raw !== "string") return null;
  const base = raw.split(";")[0]!.trim().toLowerCase();
  return (RECORDING_TYPES as readonly string[]).includes(base) ? (base as RecordingType) : null;
}

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function readRecordingId(raw: unknown): string | null {
  return typeof raw === "string" && ID.test(raw) ? raw : null;
}

export type RecordingInput = {
  scene: string;
  line: number;
  /** The line as the server has it: what the reader was asked to say. */
  shown: string;
  mime: RecordingType;
  durationMs: number;
  origin?: string;
  via?: string;
};

const tidy = (raw: unknown, max: number): string => (typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * What a client sent about a recording, as one of a line that exists — or
 * null. `consent` must be exactly "true": a missing field is a no.
 */
export function readRecording(
  fields: { scene?: unknown; line?: unknown; mime?: unknown; durationMs?: unknown; consent?: unknown; origin?: unknown; via?: unknown },
  lineOf: (scene: string, line: number) => string | undefined,
): RecordingInput | null {
  if (fields.consent !== "true" && fields.consent !== true) return null;
  if (typeof fields.scene !== "string") return null;
  const line = typeof fields.line === "string" ? Number(fields.line) : fields.line;
  if (typeof line !== "number" || !Number.isInteger(line)) return null;
  const shown = lineOf(fields.scene, line);
  if (shown === undefined) return null;
  const mime = readRecordingType(fields.mime);
  if (!mime) return null;
  const durationMs = typeof fields.durationMs === "string" ? Number(fields.durationMs) : fields.durationMs;
  if (typeof durationMs !== "number" || !Number.isFinite(durationMs)) return null;
  if (durationMs < MIN_RECORDING_MS || durationMs > MAX_RECORDING_MS) return null;
  const origin = tidy(fields.origin, MAX_ORIGIN);
  const via = readVia(fields.via);
  return { scene: fields.scene, line, shown, mime, durationMs: Math.round(durationMs), ...(origin ? { origin } : {}), ...(via ? { via } : {}) };
}

/**
 * How much unreviewed audio the server holds before it stops taking more.
 *
 * Anybody may send a recording, with no account, and the reader id is minted
 * by the browser, so "one per reader and line" bounds nothing. The address
 * limit (`lineRecording` in limits.ts: 60 per 5 minutes) times the largest
 * take is about 7 GB a day from ONE address, written to the disk every app
 * on the box shares. 512 MB of recordings nobody has listened to yet is far
 * more than a reviewer works through, and a full queue says "not now"
 * instead of filling the disk. Approved and rejected takes do not count: a
 * reviewer's decision frees the room. Read from `bytes`, never the audio.
 */
export const PENDING_BYTES_CEILING = 512 * 1024 * 1024;

/** Bytes of recordings still waiting for a person (`status = 'new'`). */
export async function pendingBytes(run: Run): Promise<number> {
  const rows = await run(`select coalesce(sum(bytes), 0)::bigint as total from line_recordings where status = 'new'`, []);
  return Number(rows[0]?.total ?? 0);
}

/** Whether one more take of `bytes` fits under the ceiling. */
export function roomFor(pending: number, bytes: number, ceiling = PENDING_BYTES_CEILING): boolean {
  return pending + bytes <= ceiling;
}

/** Whether the bytes are a size a sentence can be. */
export function sizeAllowed(bytes: number): boolean {
  return Number.isInteger(bytes) && bytes > 0 && bytes <= MAX_RECORDING_BYTES;
}

/**
 * Keep a recording. One per reader and line: saying it again replaces the
 * earlier take, and a replaced take goes back to `new` — what was approved
 * was the other one.
 */
export async function saveRecording(run: Run, course: CourseId, id: string, reader: string, input: RecordingInput, audio: Uint8Array, now: Date): Promise<string> {
  const rows = await run(
    `insert into line_recordings (id, reader, course, scene, line, shown, mime, bytes, duration_ms, audio, origin, via, status, consent_at, created_at)
     values ($1, $2, $13, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'new', $12, $12)
     on conflict (reader, course, scene, line) do update
       set shown = excluded.shown, mime = excluded.mime, bytes = excluded.bytes, duration_ms = excluded.duration_ms, audio = excluded.audio,
           origin = excluded.origin, via = excluded.via, status = 'new', decided_at = null, decided_by = null,
           consent_at = excluded.consent_at, created_at = excluded.created_at
     returning id`,
    [id, reader, input.scene, input.line, input.shown, input.mime, audio.byteLength, input.durationMs, audio, input.origin ?? null, input.via ?? null, now.toISOString(), course],
  );
  return String(rows[0]?.id ?? id);
}

/** The reader takes theirs back: row and bytes. True when there was one. */
export async function removeRecording(run: Run, course: CourseId, reader: string, scene: string, line: number): Promise<boolean> {
  const rows = await run(`delete from line_recordings where reader = $1 and scene = $2 and line = $3 and course = $4 returning id`, [reader, scene, line, course]);
  return rows.length > 0;
}

export type RecordingRow = {
  id: string;
  scene: string;
  line: number;
  shown: string;
  durationMs: number;
  origin?: string;
  via?: string;
  status: RecordingStatus;
  createdAt: string;
};

function rowOf(r: Record<string, unknown>): RecordingRow {
  const origin = r.origin === null || r.origin === undefined ? undefined : String(r.origin);
  const via = r.via === null || r.via === undefined ? undefined : String(r.via);
  return {
    id: String(r.id),
    scene: String(r.scene),
    line: Number(r.line),
    shown: String(r.shown),
    durationMs: Number(r.duration_ms),
    ...(origin ? { origin } : {}),
    ...(via ? { via } : {}),
    status: String(r.status) as RecordingStatus,
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

/** Everything sent, for the back office: what waits first, then the rest, newest first. No reader id, no bytes. */
export async function allRecordings(run: Run, course: CourseId): Promise<{ speakers: number; waiting: number; recordings: RecordingRow[] }> {
  const rows = await run(
    `select id, scene, line, shown, duration_ms, origin, via, status, created_at from line_recordings where course = $1
     order by (status = 'new') desc, created_at desc limit 500`,
    [course],
  );
  const [count] = await run(
    `select count(distinct reader)::int as speakers, count(*) filter (where status = 'new')::int as waiting from line_recordings where course = $1`,
    [course],
  );
  return { speakers: Number(count?.speakers ?? 0), waiting: Number(count?.waiting ?? 0), recordings: rows.map(rowOf) };
}

/** A person listened and decided. True when the recording exists. */
export async function decideRecording(run: Run, course: CourseId, id: string, status: Exclude<RecordingStatus, "new">, by: string, now: Date): Promise<boolean> {
  const rows = await run(`update line_recordings set status = $2, decided_at = $3, decided_by = $4 where id = $1 and course = $5 returning id`, [
    id,
    status,
    now.toISOString(),
    by,
    course,
  ]);
  return rows.length > 0;
}

/** One voice saying one line: what a learner's screen needs to offer it. */
export type Voice = { id: string; line: number; origin?: string };

/**
 * The approved recordings of a scene whose line still reads as it was said.
 *
 * `current` is the scene's lines NOW. A recording of a wording that has since
 * been corrected is a recording of another sentence, and is not offered under
 * the new one.
 */
export async function voicesOf(run: Run, course: CourseId, scene: string, current: readonly string[]): Promise<Voice[]> {
  const rows = await run(`select id, line, shown, origin from line_recordings where scene = $1 and course = $2 and status = 'approved' order by line, created_at`, [
    scene,
    course,
  ]);
  return rows
    .filter((r) => current[Number(r.line)] === String(r.shown))
    .map((r) => ({ id: String(r.id), line: Number(r.line), ...(r.origin ? { origin: String(r.origin) } : {}) }));
}

/**
 * The audio itself. Only an approved one unless the caller may hear all
 * (`any`: the back office), and only one said in this course: an id of
 * another course's recording plays nothing here.
 */
export async function recordingAudio(run: Run, course: CourseId, id: string, any = false): Promise<{ mime: RecordingType; audio: Uint8Array } | null> {
  const rows = await run(`select mime, audio, status from line_recordings where id = $1 and course = $2`, [id, course]);
  const row = rows[0];
  if (!row || (!any && row.status !== "approved")) return null;
  const mime = readRecordingType(row.mime);
  if (!mime) return null;
  return { mime, audio: row.audio as Uint8Array };
}
