#!/usr/bin/env node
/**
 * Render every line a course plays to an audio file, once, with the course's
 * open voice (`lib/config/voices.ts`), so hearing a line no longer depends on
 * the voices of the learner's device.
 *
 *   node --experimental-strip-types scripts/media/build-audio.ts             # every course with a voice
 *   node --experimental-strip-types scripts/media/build-audio.ts fr-ch it-ch # only these
 *   node --experimental-strip-types scripts/media/build-audio.ts --check     # render nothing; say what is missing
 *   node … build-audio.ts --full --out /tmp/heidi-audio                      # every line, past COURSE_AUDIO_SCOPE, for the bucket
 *
 * WHAT IT WRITES, per course, in `public/audio/<course>/`: one AAC file per
 * text (mono, 32 kbit/s, in MP4 so every browser plays it, Safari included),
 * named by `audioHash` of course, voice and text, and `index.json`, which maps
 * each text to its file (`lib/voice/audio-files.ts` reads it). A file no line
 * needs any more is deleted; a file already there is kept, so a second run
 * renders only what changed.
 *
 * WHAT IT NEEDS, none of it in the app: ffmpeg, and a Python with piper-tts
 * (GPL-3.0; a build tool here, whose output it does not cover), e.g.
 *
 *   python3 -m venv /tmp/piper && /tmp/piper/bin/pip install piper-tts==1.9.2
 *   PIPER_PYTHON=/tmp/piper/bin/python PIPER_VOICES=/tmp/piper-voices node … build-audio.ts
 *
 * A voice model missing from PIPER_VOICES is downloaded from
 * rhasspy/piper-voices on Hugging Face. Nothing here spends model tokens or
 * calls a paid service.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { courseData } from "../../lib/course/data.ts";
import { COURSE_AUDIO_SCOPE, COURSE_VOICES, fileVoiceOf, type FileVoice } from "../../lib/config/voices.ts";
import { courseVoice } from "../../lib/voice/read-aloud.ts";
import { AUDIO_EXT, type AudioIndex } from "../../lib/voice/audio-files.ts";
import { audioHash, spokenTexts, type CourseLines } from "./audio-lines.ts";

export const AUDIO_DIR = fileURLToPath(new URL("../../public/audio/", import.meta.url));
const RENDER = fileURLToPath(new URL("./render-audio.py", import.meta.url));
const say = (line: string) => console.log(`[audio] ${line}`);

/** `de_DE-thorsten-medium` → its path in rhasspy/piper-voices. */
function modelUrl(id: string): string {
  const [locale, name, quality] = id.split("-");
  return `https://huggingface.co/rhasspy/piper-voices/resolve/main/${locale!.split("_")[0]}/${locale}/${name}/${quality}/${id}`;
}

async function ensureModel(voice: FileVoice, dir: string): Promise<string> {
  mkdirSync(dir, { recursive: true });
  const onnx = join(dir, `${voice.id}.onnx`);
  for (const ext of ["onnx", "onnx.json"]) {
    const file = join(dir, `${voice.id}.${ext}`);
    if (existsSync(file)) continue;
    say(`downloading ${voice.id}.${ext}`);
    const response = await fetch(`${modelUrl(voice.id)}.${ext}`);
    if (!response.ok) throw new Error(`${voice.id}.${ext}: HTTP ${response.status}`);
    writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  }
  return onnx;
}

function run(command: string, args: string[], input?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: [input === undefined ? "ignore" : "pipe", "ignore", "inherit"] });
    child.on("error", reject);
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`))));
    if (input !== undefined) child.stdin!.end(input);
  });
}

/** Mono AAC at 32 kbit/s, metadata stripped so the same WAV gives the same bytes. */
const encode = (wav: string, out: string) =>
  run("ffmpeg", ["-v", "error", "-y", "-i", wav, "-ac", "1", "-c:a", "aac", "-b:a", "32k", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-movflags", "+faststart", out]);

async function pool<T>(items: readonly T[], size: number, work: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) await work(items[next++]!);
  }));
}

type Plan = { dir: string; course: string; voice: FileVoice; index: AudioIndex; missing: { key: string; hash: string }[]; orphans: string[] };

/**
 * The lines a course plays, or only those its scope keeps in the repository
 * (`COURSE_AUDIO_SCOPE`): the scenes of its first guided path, without the
 * reading texts.
 */
function linesOf(course: string, full: boolean): CourseLines {
  const data = courseData(course);
  const scenes = data.situations.flatMap((d) => d.situations);
  if (full || COURSE_AUDIO_SCOPE[course] !== "first-path") return { phrases: scenes.flatMap((s) => s.phrases), texts: data.reading.shelf };
  const first = new Set(data.guided.paths[0]?.lessons ?? []);
  return { phrases: scenes.filter((s) => first.has(s.id)).flatMap((s) => s.phrases), texts: [] };
}

/** What a course needs: every text and its file, which files are not there yet, and which are no longer needed. */
function planOf(course: string, { full = false, out = AUDIO_DIR } = {}): Plan | null {
  const voice = fileVoiceOf(course);
  if (!voice) return null;
  const texts = spokenTexts(linesOf(course, full), courseVoice(courseData(course).pack));
  const files = Object.fromEntries(texts.map((key) => [key, audioHash(course, voice.id, key)]));
  const dir = join(out, course);
  const present = new Set(existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(`.${AUDIO_EXT}`)) : []);
  const wanted = new Set(Object.values(files).map((h) => `${h}.${AUDIO_EXT}`));
  return {
    dir,
    course,
    voice,
    index: { voice: voice.id, name: voice.name, files },
    missing: Object.entries(files).filter(([, h]) => !present.has(`${h}.${AUDIO_EXT}`)).map(([key, hash]) => ({ key, hash })),
    orphans: [...present].filter((f) => !wanted.has(f)),
  };
}

async function render(plan: Plan, python: string, voices: string): Promise<void> {
  const { dir } = plan;
  mkdirSync(dir, { recursive: true });
  for (const orphan of plan.orphans) rmSync(join(dir, orphan));
  if (plan.missing.length > 0) {
    const model = await ensureModel(plan.voice, voices);
    const tmp = mkdtempSync(join(tmpdir(), "heidi-audio-"));
    try {
      const jobs = plan.missing.map(({ key, hash }) => ({ text: key, out: join(tmp, `${hash}.wav`), hash }));
      say(`${plan.course}: rendering ${jobs.length} lines with ${plan.voice.id}`);
      await run(python, ["-I", RENDER], JSON.stringify({ model, jobs: jobs.map(({ text, out }) => ({ text, out })) }));
      await pool(jobs, 4, (job) => encode(job.out, join(dir, `${job.hash}.${AUDIO_EXT}`)));
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }
  writeFileSync(join(dir, "index.json"), `${JSON.stringify(plan.index, null, 1)}\n`);
}

function sizeOf(dir: string): { files: number; bytes: number } {
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(`.${AUDIO_EXT}`)) : [];
  return { files: files.length, bytes: files.reduce((n, f) => n + statSync(join(dir, f)).size, 0) };
}

async function main() {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const full = args.includes("--full");
  const outAt = args.indexOf("--out");
  const out = outAt >= 0 ? args[outAt + 1]! : AUDIO_DIR;
  const asked = args.filter((a, i) => !a.startsWith("--") && (outAt < 0 || i !== outAt + 1));
  const courses = asked.length > 0 ? asked : Object.keys(COURSE_VOICES);
  const python = process.env.PIPER_PYTHON ?? "python3";
  const voices = process.env.PIPER_VOICES ?? join(tmpdir(), "piper-voices");
  let stale = false;
  for (const course of courses) {
    const plan = planOf(course, { full, out });
    if (!plan) {
      say(`${course}: no voice in lib/config/voices.ts; its lines stay with the device's voice`);
      continue;
    }
    const left = plan.index.files;
    // A number left for the voice to read: eSpeak NG reads them in the language's general form, which a listener should check.
    const digits = Object.keys(left).filter((k) => /\d/u.test(k));
    if (digits.length > 0) say(`${course}: ${digits.length} texts hand the voice a number to read (a native listener should check them)`);
    if (check) {
      if (plan.missing.length || plan.orphans.length) stale = true;
      say(`${course}: ${Object.keys(left).length} texts, ${plan.missing.length} without a file, ${plan.orphans.length} files no line needs`);
      continue;
    }
    await render(plan, python, voices);
    const { files, bytes } = sizeOf(plan.dir);
    say(`${course}: ${files} files, ${(bytes / 1e6).toFixed(2)} MB`);
  }
  if (stale) process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}

export { planOf };
