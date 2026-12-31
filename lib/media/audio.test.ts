import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { COURSE_VOICES, VOICES } from "../config/voices.ts";
import { COURSES, courseById } from "../course/registry.ts";
import { packOf } from "../variety/active.ts";
import { situationsFor } from "../situations/active.ts";
import { courseVoice, sayable } from "../voice/read-aloud.ts";
import { AUDIO_EXT, audioKey, isAudioIndex, type AudioIndex } from "../voice/audio-files.ts";
import { audioHash } from "../../scripts/media/audio-lines.ts";
import { planOf } from "../../scripts/media/build-audio.ts";
import { audioObjects } from "../../scripts/media/upload-audio.mjs";

/**
 * THE GENERATED AUDIO, HELD TO ITS INDEX (`scripts/media/build-audio.ts`).
 * Every file an index promises is there and is an MP4; every file there is
 * promised; each file's name is the hash of its course, voice and text, so a
 * file can never be played for words it does not say; and a course whose
 * line no voice may say has nothing but meanings rendered.
 */
const AUDIO = fileURLToPath(new URL("../../public/audio/", import.meta.url));
const courses = existsSync(AUDIO) ? readdirSync(AUDIO).filter((d) => statSync(join(AUDIO, d)).isDirectory()) : [];
const indexOf = (course: string): AudioIndex => JSON.parse(readFileSync(join(AUDIO, course, "index.json"), "utf8"));

test("every audio folder is a course with a voice, and its index is well formed", () => {
  for (const course of courses) {
    assert.ok(courseById(course), `${course}: no such course`);
    const index = indexOf(course);
    assert.ok(isAudioIndex(index), `${course}: index.json is malformed`);
    const voice = VOICES[COURSE_VOICES[course]!];
    assert.ok(voice, `${course}: has files but no voice in lib/config/voices.ts`);
    assert.equal(index.voice, voice.id, `${course}: rendered with another voice than the one configured`);
    assert.equal(index.name, voice.name);
  }
});

test("the recording job on GitHub knows every course that has a voice", () => {
  const job = readFileSync(new URL("../../.github/workflows/audio.yml", import.meta.url), "utf8");
  const listed = /course: \[([^\]]+)\]/.exec(job)?.[1]?.split(",").map((id) => id.trim());
  assert.deepEqual(listed?.sort(), Object.keys(COURSE_VOICES).sort());
});

test("every line a voice may say has its recording, so hearing it needs no voice on the device", () => {
  for (const course of COURSES) {
    if (courseVoice(packOf(course)).reads === "none") continue;
    const plan = planOf(course.id);
    assert.ok(plan, `${course.id}: a voice may read it, but lib/config/voices.ts lists no recording voice`);
    const missing = plan.missing.map((m) => m.key);
    assert.equal(missing.length, 0, `${course.id}: ${missing.length} lines have no recording, e.g. «${missing.slice(0, 3).join("», «")}». Run the «Audio» workflow on this branch.`);
  }
});

test("every file is promised, every promise is a file, and each name is the hash of its words", () => {
  for (const course of courses) {
    const index = indexOf(course);
    const onDisk = new Set(readdirSync(join(AUDIO, course)).filter((f) => f !== "index.json"));
    const promised = new Set<string>();
    for (const [key, hash] of Object.entries(index.files)) {
      assert.equal(audioKey(key), key, `${course}: «${key}» is not a normalised key`);
      assert.equal(hash, audioHash(course, index.voice, key), `${course}: the file for «${key}» is not named by its words`);
      const file = `${hash}.${AUDIO_EXT}`;
      promised.add(file);
      assert.ok(onDisk.has(file), `${course}: ${file} («${key}») is missing`);
      const head = readFileSync(join(AUDIO, course, file)).subarray(4, 8).toString("latin1");
      assert.equal(head, "ftyp", `${course}: ${file} is not an MP4`);
    }
    const orphans = [...onDisk].filter((f) => !promised.has(f));
    assert.deepEqual(orphans, [], `${course}: files no index promises`);
  }
});

test("a course whose line no voice may say has only its meanings rendered, never the line", () => {
  for (const course of courses) {
    const pack = packOf(courseById(course)!);
    const voice = courseVoice(pack);
    assert.notEqual(voice.reads, "none", `${course}: files for a course whose voice reads nothing`);
    if (voice.reads !== "meaning") continue;
    const keys = new Set(Object.keys(indexOf(course).files));
    const lines = situationsFor(pack).flatMap((d) => d.situations.flatMap((s) => s.phrases));
    assert.ok(lines.length > 0);
    for (const line of lines) {
      const said = audioKey(sayable(line.target.trim(), voice.readAs));
      // Where a line and its meaning are the same words, the file is the meaning's.
      if (said === audioKey(sayable(line.bridge.trim(), voice.readAs))) continue;
      assert.ok(!keys.has(said), `${course}: the line «${line.target}» was rendered with a voice that cannot say it`);
    }
  }
});

test("the bucket gets each course's files before its index, files immutable and the index not", () => {
  const objects = audioObjects(AUDIO);
  for (const course of courses) {
    const mine = objects.filter((o) => o.key.startsWith(`audio/${course}/`));
    assert.equal(mine.at(-1)?.key, `audio/${course}/index.json`, `${course}: an index must never name a file not yet uploaded`);
    assert.ok(mine.slice(0, -1).every((o) => o.type === "audio/mp4" && o.cacheControl === undefined));
    assert.match(mine.at(-1)!.cacheControl!, /max-age=300/);
  }
});
