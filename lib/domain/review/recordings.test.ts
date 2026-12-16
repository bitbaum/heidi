import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import {
  MAX_RECORDING_BYTES,
  MAX_RECORDING_MS,
  MIN_RECORDING_MS,
  PENDING_BYTES_CEILING,
  allRecordings,
  decideRecording,
  readRecording,
  readRecordingId,
  readRecordingType,
  recordingAudio,
  pendingBytes,
  removeRecording,
  roomFor,
  saveRecording,
  sizeAllowed,
  voicesOf,
} from "./recordings.ts";
import { DEFAULT_COURSE } from "../../course/registry.ts";

const ZH = DEFAULT_COURSE.id;
const LINES: Record<string, string[]> = { handover: ["first line", "second line"] };
const lineOf = (scene: string, line: number) => LINES[scene]?.[line];
const A = "a1b2c3d4-1111-4111-8111-11111111abcd";
const B = "22222222-2222-4222-8222-222222222222";
const ID1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const ID2 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const ID3 = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

const good = { scene: "handover", line: "1", mime: "audio/webm;codecs=opus", durationMs: "2400", consent: "true" };

test("a recording is only of a line that exists, with consent said, of a length a sentence has", () => {
  assert.deepEqual(readRecording(good, lineOf), { scene: "handover", line: 1, shown: "second line", mime: "audio/webm", durationMs: 2400 });
  for (const bad of [
    { ...good, consent: undefined },
    { ...good, consent: "false" },
    { ...good, consent: "yes" },
    { ...good, line: "2" },
    { ...good, line: "0.5" },
    { ...good, scene: "elsewhere" },
    { ...good, mime: "video/webm" },
    { ...good, mime: "text/html" },
    { ...good, durationMs: String(MIN_RECORDING_MS - 1) },
    { ...good, durationMs: String(MAX_RECORDING_MS + 1) },
    { ...good, durationMs: "soon" },
  ]) {
    assert.equal(readRecording(bad, lineOf), null, JSON.stringify(bad));
  }
});

test("the wording kept is the server's, and where a reader is from is a few words", () => {
  const sent: Record<string, unknown> = { ...good, shown: "something else", origin: `  Zürcher   Oberland ${"x".repeat(200)}`, via: "Home A" };
  const read = readRecording(sent, lineOf)!;
  assert.equal(read.shown, "second line");
  assert.ok(read.origin!.startsWith("Zürcher Oberland") && read.origin!.length <= 80);
  // «Home A» is not a code a sender can have chosen (`readVia`): dropped, not stored.
  assert.equal(read.via, undefined);
});

test("only audio a browser records, and only a size a sentence can be", () => {
  assert.equal(readRecordingType("audio/mp4"), "audio/mp4");
  assert.equal(readRecordingType("AUDIO/OGG; codecs=opus"), "audio/ogg");
  for (const bad of ["audio/wav", "application/octet-stream", "", 7, null]) assert.equal(readRecordingType(bad), null, String(bad));
  assert.ok(sizeAllowed(1) && sizeAllowed(MAX_RECORDING_BYTES));
  for (const bad of [0, -1, MAX_RECORDING_BYTES + 1, 1.5, Number.NaN]) assert.equal(sizeAllowed(bad), false, String(bad));
  assert.equal(readRecordingId(ID1), ID1);
  for (const bad of ["1", `${ID1}/../x`, ID1.toUpperCase(), null]) assert.equal(readRecordingId(bad), null, String(bad));
});

describe("recordings in the database", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const NOW = new Date("2026-12-03T12:00:00.000Z");
  const LATER = new Date("2026-12-03T13:00:00.000Z");
  const input = (line: number, more: object = {}) => readRecording({ ...good, line: String(line), ...more }, lineOf)!;
  const bytes = (...values: number[]) => new Uint8Array(values);

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  test("nothing is published by being sent: a new recording is served to nobody but the back office", async () => {
    await saveRecording(run, ZH, ID1, A, input(0, { origin: "Winterthur" }), bytes(1, 2, 3), NOW);
    assert.equal(await recordingAudio(run, ZH, ID1), null);
    assert.deepEqual([...(await recordingAudio(run, ZH, ID1, true))!.audio], [1, 2, 3]);
    assert.deepEqual(await voicesOf(run, ZH, "handover", LINES.handover!), []);
  });

  test("approved, it is a voice of its line; rejected, it is not", async () => {
    await saveRecording(run, ZH, ID2, B, input(0), bytes(9), NOW);
    assert.equal(await decideRecording(run, ZH, ID1, "approved", "owner-1", LATER), true);
    assert.equal(await decideRecording(run, ZH, ID2, "rejected", "owner-1", LATER), true);
    assert.equal(await decideRecording(run, ZH, ID3, "approved", "owner-1", LATER), false);
    assert.deepEqual(await voicesOf(run, ZH, "handover", LINES.handover!), [{ id: ID1, line: 0, origin: "Winterthur" }]);
    assert.equal((await recordingAudio(run, ZH, ID1))!.mime, "audio/webm");
    assert.equal(await recordingAudio(run, ZH, ID2), null);
  });

  test("a recording of a wording corrected since is not offered under the new one", async () => {
    assert.deepEqual(await voicesOf(run, ZH, "handover", ["first line, corrected", "second line"]), []);
  });

  test("saying it again replaces the take, and what was approved was the other one", async () => {
    const id = await saveRecording(run, ZH, ID3, A, input(0), bytes(7, 7), LATER);
    // One row per reader and line: the first id stays, the bytes are the new ones.
    assert.equal(id, ID1);
    assert.deepEqual([...(await recordingAudio(run, ZH, ID1, true))!.audio], [7, 7]);
    assert.equal(await recordingAudio(run, ZH, ID1), null);
    assert.deepEqual(await voicesOf(run, ZH, "handover", LINES.handover!), []);
  });

  test("the back office sees what waits first, and no reader id", async () => {
    const all = await allRecordings(run, ZH);
    assert.equal(all.speakers, 2);
    assert.equal(all.waiting, 1);
    assert.deepEqual(all.recordings.map((r) => r.status), ["new", "rejected"]);
    assert.ok(!JSON.stringify(all).includes(A) && !JSON.stringify(all).includes(B));
  });

  test("only takes nobody has decided on count against the queue's ceiling", async () => {
    // A's replaced take (2 bytes) waits; B's (1 byte) was rejected and frees its room.
    assert.equal(await pendingBytes(run), 2);
    assert.equal(roomFor(PENDING_BYTES_CEILING - 2, 2), true);
    assert.equal(roomFor(PENDING_BYTES_CEILING - 1, 2), false, "a full queue refuses rather than fills the shared disk");
  });

  test("a reader takes theirs back, and only theirs", async () => {
    assert.equal(await removeRecording(run, ZH, B, "handover", 1), false);
    assert.equal(await removeRecording(run, ZH, A, "handover", 0), true);
    assert.equal(await recordingAudio(run, ZH, ID1, true), null);
    assert.equal((await allRecordings(run, ZH)).recordings.length, 1);
  });
});
