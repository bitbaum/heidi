import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../db/run.ts";
import { DEFAULT_COURSE, type Course } from "./registry.ts";
import { UKRAINIAN } from "../variety/packs/uk.ts";
import { VARIETY } from "../variety/active.ts";
import { SITUATIONS } from "../situations/active.ts";
import { buildPracticeBank, PACK_ITEMS } from "../domain/practice/published.ts";
import { restore } from "../domain/practice/resume.ts";
import { allReviews, readReview, saveReview } from "../domain/review/lines.ts";
import { allRecordings, decideRecording, readRecording, recordingAudio, saveRecording, voicesOf } from "../domain/review/recordings.ts";

/**
 * A02: COURSE IDENTITY IS AUTHORITATIVE.
 *
 * Each test injects something of the WRONG course (a pack, a question, a
 * recording, a verdict) and expects a mismatch and no activity across
 * courses. A scene id is a blueprint every course shares
 * (`lib/course/readiness.ts`), so `handover` line 0 exists in both courses
 * below and is a different sentence in each: only the course tells them apart.
 */
const UK: Course = { id: "uk", pack: UKRAINIAN.tag, entry: "zero", bridge: "en", names: { en: { name: "Ukrainian", in: "in Ukrainian" } } };
const ZH = DEFAULT_COURSE.id;
const NOW = new Date("2026-12-15T10:00:00.000Z");

describe("a pack or a question of another course", () => {
  test("a bank refuses another course's pack", () => {
    assert.throws(() => buildPracticeBank(DEFAULT_COURSE, UKRAINIAN, SITUATIONS), /expects gsw-u-sd-chzh/);
    assert.throws(() => buildPracticeBank(UK, VARIETY, SITUATIONS), /expects uk/);
  });

  test("a sitting saved with another course's questions does not resume", () => {
    const uk = buildPracticeBank(UK, UKRAINIAN, []).items;
    const zurich = PACK_ITEMS;
    const saved = (ids: string[]) => ({ key: "all", ids, at: 0, outcomes: [], savedAt: NOW.toISOString() });
    // Its own course's ids resume, so the refusals below are about the course.
    assert.ok(restore(saved([zurich[0]!.id]), "all", zurich, NOW));
    assert.ok(restore(saved([uk[0]!.id]), "all", uk, NOW));
    assert.equal(restore(saved([uk[0]!.id]), "all", zurich, NOW), null);
    assert.equal(restore(saved([zurich[0]!.id]), "all", uk, NOW), null);
    const zurichIds = new Set(zurich.map((i) => i.id));
    assert.ok(uk.every((i) => !zurichIds.has(i.id)), "a Ukrainian question id is also a Zurich one");
  });
});

describe("verdicts and recordings of another course", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../drizzle/", import.meta.url);
  const apply = async (sql: string) => {
    for (const statement of sql.split("--> statement-breakpoint")) if (statement.trim()) await db.exec(statement);
  };
  const READER = "a1b2c3d4-1111-4111-8111-11111111abcd";
  const ID_ZH = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const ID_UK = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const LINES: Record<string, Record<string, string[]>> = { [ZH]: { handover: ["Zurich line"] }, [UK.id]: { handover: ["Ukrainian line"] } };
  const lineOf = (course: string) => (scene: string, line: number) => LINES[course]![scene]?.[line];
  const recording = (course: string) =>
    readRecording({ scene: "handover", line: 0, mime: "audio/webm", durationMs: 2000, consent: "true" }, lineOf(course))!;

  before(async () => {
    db = new PGlite();
    const files = readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
    const at = files.indexOf("0060_course_lines.sql");
    const contract = files.indexOf("0065_course_keys.sql");
    for (const f of files.slice(0, at)) await apply(readFileSync(new URL(f, DIR), "utf8"));
    // Written before the migration, by the code of the day: no course named.
    await db.exec(`insert into line_reviews (reader, scene, line, verdict, shown) values ('${READER}', 'handover', 0, 'ok', 'Zurich line')`);
    for (const f of files.slice(at, contract)) await apply(readFileSync(new URL(f, DIR), "utf8"));
    // The previous release, still serving during the build: its upsert still finds its key.
    await db.exec(
      `insert into line_reviews (reader, scene, line, verdict, shown) values ('${READER}', 'handover', 0, 'ok', 'Zurich line')
       on conflict (reader, scene, line) do update set verdict = excluded.verdict`,
    );
    for (const f of files.slice(contract)) await apply(readFileSync(new URL(f, DIR), "utf8"));
  });
  after(async () => db.close());

  test("a Zurich verdict from before courses is still the Zurich course's", async () => {
    const zurich = await allReviews(run, ZH);
    assert.equal(zurich.readers, 1);
    assert.deepEqual(zurich.lines.map((l) => [l.scene, l.line, l.ok]), [["handover", 0, 1]]);
    assert.equal((await allReviews(run, UK.id)).readers, 0);
  });

  test("one reader's verdicts on the same blueprint line in two courses are two verdicts, each read only by its course", async () => {
    await saveReview(run, UK.id, READER, readReview({ scene: "handover", line: 0, verdict: "wrong", suggestion: "x" }, lineOf(UK.id))!, NOW);
    const zurich = await allReviews(run, ZH);
    const uk = await allReviews(run, UK.id);
    assert.deepEqual(zurich.lines.map((l) => [l.shown, l.ok, l.wrong]), [[["Zurich line"], 1, 0]], "the Ukrainian verdict replaced or joined the Zurich one");
    assert.deepEqual(uk.lines.map((l) => [l.shown, l.ok, l.wrong]), [[["Ukrainian line"], 0, 1]]);
  });

  test("another course's recording is neither listed, decided, offered nor played here", async () => {
    await saveRecording(run, ZH, ID_ZH, READER, recording(ZH), new Uint8Array([1]), NOW);
    const uk = await saveRecording(run, UK.id, ID_UK, READER, recording(UK.id), new Uint8Array([2]), NOW);
    assert.equal(uk, ID_UK, "the same reader and blueprint line in another course replaced the Zurich take");

    // The wrong course deciding, listing or playing it: nothing.
    assert.equal(await decideRecording(run, ZH, ID_UK, "approved", "owner", NOW), false);
    assert.deepEqual((await allRecordings(run, ZH)).recordings.map((r) => r.id), [ID_ZH]);
    assert.equal(await recordingAudio(run, ZH, ID_UK, true), null);

    // Approved in its own course, still nothing in Zurich, even for a line with the same wording.
    assert.equal(await decideRecording(run, UK.id, ID_UK, "approved", "owner", NOW), true);
    assert.deepEqual(await voicesOf(run, ZH, "handover", ["Ukrainian line"]), []);
    assert.equal(await recordingAudio(run, ZH, ID_UK), null);
    assert.deepEqual((await recordingAudio(run, UK.id, ID_UK))?.audio, new Uint8Array([2]));
    assert.deepEqual(await voicesOf(run, UK.id, "handover", LINES[UK.id]!.handover!), [{ id: ID_UK, line: 0 }]);
  });
});
