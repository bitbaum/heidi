/**
 * THE SEAM FOR PRE-GENERATED AUDIO: a file rendered once on our side for a
 * line of a course, so hearing it does not depend on which voices the
 * learner's device has. Every «Listen» control asks here first and falls back
 * to the device's voice (`voice/listen-line.tsx`).
 *
 * HOW A LINE FINDS ITS FILE. `scripts/media/build-audio.ts` renders every
 * line a course plays with the course's open voice (`config/voices.ts`) and
 * writes, per course, `<base>/<course>/index.json`: the voice, and for each
 * line's spoken text (`audioKey`) the content hash its file is named by. The
 * index is fetched once per course when a control first needs it
 * (`loadAudioIndex`); until it has arrived, or for a line it does not list,
 * `audioFor` answers null and the device's voice reads the line, as before.
 *
 * `text` is what `readAloud` hands a voice, so a file is keyed by exactly the
 * words it says: a line whose wording changes simply has no file until the
 * script is run again, and is never read from the old one.
 */

/** One course's files, as the build script writes them. */
export type AudioIndex = {
  /** The voice's id (`config/voices.ts`): part of every file's hash. */
  voice: string;
  /** What the learner is told is speaking. */
  name: string;
  /** Spoken text (`audioKey`) → the file's content hash. */
  files: Readonly<Record<string, string>>;
};

/** The extension of every file: AAC in MP4, which every browser plays, Safari included. */
export const AUDIO_EXT = "m4a";

/**
 * Where the files are served from: the box's own `public/audio/` unless a
 * bucket is named. Not `NEXT_PUBLIC_MEDIA_BASE`: that one is switched on when
 * the photographs are in the bucket, which says nothing about the audio.
 */
export const AUDIO_BASE = (process.env.NEXT_PUBLIC_AUDIO_BASE ?? "/audio").replace(/\/+$/u, "");

/**
 * The text a file is keyed by: what is said, not how it was typed. Unicode
 * composed, runs of white space as one space, no space at the ends — so a
 * line written with a non-breaking space or a decomposed «é» finds the file
 * rendered from the same words.
 */
export function audioKey(text: string): string {
  return text.normalize("NFC").replace(/\s+/gu, " ").trim();
}

/** The hash of the file for this text in this index, or null. */
export function fileOf(index: AudioIndex | null | undefined, text: string): string | null {
  if (!index) return null;
  const key = audioKey(text);
  return key && Object.hasOwn(index.files, key) ? index.files[key]! : null;
}

/** The URL of one file. */
export function audioUrl(course: string, hash: string, base = AUDIO_BASE): string {
  return `${base}/${encodeURIComponent(course)}/${hash}.${AUDIO_EXT}`;
}

/** A file's name: 16 hex digits of a content hash (`scripts/media/build-audio.ts`). */
export const AUDIO_HASH = /^[0-9a-f]{16}$/u;

/** Whether a fetched body is an index: anything else is treated as none. */
export function isAudioIndex(value: unknown): value is AudioIndex {
  const v = value as Partial<AudioIndex> | null;
  return (
    typeof v === "object" &&
    v !== null &&
    typeof v.voice === "string" &&
    typeof v.name === "string" &&
    typeof v.files === "object" &&
    v.files !== null &&
    Object.values(v.files).every((h) => typeof h === "string" && AUDIO_HASH.test(h))
  );
}

type Fetch = (url: string) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

/** Per course: the index once fetched (null for none), and the fetch in flight. */
const loaded = new Map<string, AudioIndex | null>();
const pending = new Map<string, Promise<AudioIndex | null>>();

/**
 * Fetch a course's index, once per page load. Never rejects: a course with
 * no files, a network error or a malformed body all mean «no index», and the
 * device's voice reads every line.
 */
export function loadAudioIndex(course: string, fetcher: Fetch = (url) => fetch(url), base = AUDIO_BASE): Promise<AudioIndex | null> {
  if (loaded.has(course)) return Promise.resolve(loaded.get(course) ?? null);
  const inFlight = pending.get(course);
  if (inFlight) return inFlight;
  const request = fetcher(`${base}/${encodeURIComponent(course)}/index.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((body) => (isAudioIndex(body) ? body : null))
    .catch(() => null)
    .then((index) => {
      loaded.set(course, index);
      pending.delete(course);
      return index;
    });
  pending.set(course, request);
  return request;
}

/** A course's index once it has arrived (null: it has none); undefined until then. */
export function audioIndexOf(course: string): AudioIndex | null | undefined {
  return loaded.get(course);
}

/** The URL of the file rendered for exactly this text in this course, or null: then the device's voice reads it. */
export function audioFor(course: string, text: string): string | null {
  const hash = fileOf(loaded.get(course), text);
  return hash ? audioUrl(course, hash) : null;
}

/** For tests: forget every index fetched. */
export function resetAudioIndexes(): void {
  loaded.clear();
  pending.clear();
}
