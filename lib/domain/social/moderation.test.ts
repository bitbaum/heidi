import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { SHARED_THINGS, SHARING, shareLink } from "../../config/sharing.ts";
import { challengeBoard, challengeToPlay, createChallenge, submitChallenge } from "../play/service.ts";
import { EVERYTHING } from "../play/subject.ts";
import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { blockedAround, removeReported, reportGroupMember, reportPlayer } from "./moderation.ts";

/**
 * Report, block and the sharing rule for study groups and playing together
 * (PRD T03), against an in-process Postgres built from the migration files.
 */
describe("social moderation and sharing, in the database", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());
  const NOW = Date.UTC(2026, 11, 15, 12);

  async function group(): Promise<string> {
    const [row] = await run(`INSERT INTO study_groups (name, created_by, invite_token) VALUES ('G', 'ann', md5(random()::text)) RETURNING id`, []);
    const id = String(row!.id);
    for (const who of ["ann", "ben", "cyd"]) await run(`INSERT INTO group_members (group_id, actor_id, display_name) VALUES ($1, $2, $3)`, [id, who, who.toUpperCase()]);
    await run(
      `INSERT INTO group_messages (group_id, author_id, body, created_at) VALUES ($1, 'ben', 'one', now() - interval '3 minutes'), ($1, 'ben', 'two', now() - interval '2 minutes'), ($1, 'cyd', 'not bens', now() - interval '1 minute')`,
      [id],
    );
    return id;
  }

  test("a group report keeps only the reported member's lines here, and a block keeps the two apart both ways", async () => {
    const id = await group();
    const done = await reportGroupMember(run, { groupId: id, reporterId: "ann", member: "ben", reason: "insult", note: "please look", block: true }, NOW);
    assert.deepEqual(done, { ok: true, reported: true, blocked: true });
    const [report] = await run(`SELECT table_id, reported_name, excerpt FROM stammtisch_reports WHERE reported_id = 'ben'`, []);
    assert.equal(report!.table_id, `group:${id}`);
    assert.equal(report!.reported_name, "BEN");
    assert.deepEqual((report!.excerpt as { body: string }[]).map((e) => e.body), ["one", "two", "please look"]);
    assert.ok((await blockedAround(run, "ann")).has("ben"));
    assert.ok((await blockedAround(run, "ben")).has("ann"), "a block works both ways");
    const log = await run(`SELECT action FROM exchange_moderation_log WHERE actor_id = 'ann' ORDER BY id`, []);
    assert.deepEqual(log.map((r) => r.action), ["group_report", "group_block"]);
  });

  test("nobody reports themselves, a stranger, or somebody who left; nor without a reason or a block", async () => {
    const id = await group();
    assert.deepEqual(await reportGroupMember(run, { groupId: id, reporterId: "ann", member: "ann", reason: "other" }, NOW), { ok: false, error: "bad" });
    assert.deepEqual(await reportGroupMember(run, { groupId: id, reporterId: "ann", member: "cyd" }, NOW), { ok: false, error: "bad" });
    assert.deepEqual(await reportGroupMember(run, { groupId: id, reporterId: "zed", member: "cyd", reason: "other" }, NOW), { ok: false, error: "gone" });
    await run(`UPDATE group_members SET left_at = now() WHERE group_id = $1 AND actor_id = 'cyd'`, [id]);
    assert.deepEqual(await reportGroupMember(run, { groupId: id, reporterId: "ann", member: "cyd", reason: "other" }, NOW), { ok: false, error: "gone" });
  });

  test("the owner's removal takes the reported member out of that group only", async () => {
    const id = await group();
    await reportGroupMember(run, { groupId: id, reporterId: "cyd", member: "ann", reason: "hate" }, NOW);
    const [report] = await run(`SELECT id FROM stammtisch_reports WHERE table_id = $1 AND reported_id = 'ann'`, [`group:${id}`]);
    assert.equal(await removeReported(run, String(report!.id), "owner", NOW), true);
    const [ann] = await run(`SELECT left_at FROM group_members WHERE group_id = $1 AND actor_id = 'ann'`, [id]);
    assert.notEqual(ann!.left_at, null);
    assert.equal(await removeReported(run, String(report!.id), "owner", NOW), false, "a decided report is not decided twice");
  });

  test("a name in a game can be reported without an account, and the owner deletes it from that game", async () => {
    const made = await createChallenge(run, courseData(ACTIVE_COURSE.id), EVERYTHING, NOW);
    assert.ok(made);
    const play = await challengeToPlay(run, made.id, NOW);
    const picks = play!.questions.map(() => 0);
    assert.ok((await submitChallenge(run, made.id, { nickname: "Rude Name", picks, ms: 9000 }, NOW)).ok);
    assert.deepEqual(await reportPlayer(run, { kind: "challenge", id: made.id, nickname: "Nobody", reason: "insult", reporterId: "anonymous" }, NOW), { ok: false, error: "gone" });
    assert.deepEqual(await reportPlayer(run, { kind: "challenge", id: made.id, nickname: "Rude Name", reason: "nope", reporterId: "anonymous" }, NOW), { ok: false, error: "bad" });
    assert.deepEqual(await reportPlayer(run, { kind: "challenge", id: made.id, nickname: "Rude Name", reason: "insult", reporterId: "anonymous" }, NOW), { ok: true });
    const [report] = await run(`SELECT id, reported_id FROM stammtisch_reports WHERE table_id = $1`, [`play:challenge:${made.id}`]);
    assert.equal(report!.reported_id, `play:challenge:${made.id}:Rude Name`, "a player's reported id matches no account");
    assert.equal(await removeReported(run, String(report!.id), "owner", NOW), true);
    assert.deepEqual(await challengeBoard(run, made.id, NOW), []);
  });

  test("a challenge link carries the activity and no learner's answers (the sharing rule)", async () => {
    const made = await createChallenge(run, courseData(ACTIVE_COURSE.id), EVERYTHING, NOW);
    assert.ok(made);
    const before = await challengeToPlay(run, made.id, NOW);
    const picks = before!.questions.map((_, i) => i % 2);
    const handed = await submitChallenge(run, made.id, { nickname: "Learner", picks, ms: 12_345, ranked: true }, NOW);
    assert.ok(handed.ok);

    // What anybody who opens the link receives: the questions without answers, and a board of names and totals.
    const link = shareLink("de", { kind: "challenge", id: made.id });
    assert.equal(link, `/de/play/c/${made.id}`);
    const opened = { challenge: await challengeToPlay(run, made.id, NOW), board: await challengeBoard(run, made.id, NOW) };
    const json = JSON.stringify(opened);
    assert.deepEqual(opened.challenge, before, "the activity is the same for everybody, before and after somebody played it");
    assert.ok(!/"answers"|"picks"|"key"/.test(json), "no answer, no pick, no key in what the link opens");
    assert.deepEqual(Object.keys(opened.board![0]!).sort(), ["ms", "nickname", "rank", "right"]);
  });

  test("a lesson or activity link is the id and nothing else; anything that is not a plain id is refused", () => {
    assert.equal(shareLink("en", { kind: "lesson", id: "appointment" }), "/en/situations/appointment");
    assert.equal(shareLink("en", { kind: "activity", id: "reschedule-appointment" }), "/en/stammtisch/exchange?activity=reschedule-appointment");
    assert.equal(shareLink("en", { kind: "lesson", id: "appointment?answers=1,2" }), null);
    assert.equal(shareLink("en", { kind: "challenge", id: "x/../../y" }), null);
  });

  test("every shared thing has a written rule, and nothing a learner made is shown by default beyond them", () => {
    for (const thing of SHARED_THINGS) {
      const rule = SHARING[thing];
      assert.ok(rule.undo.length > 0, thing);
      if (thing !== "invitation") assert.ok(rule.byDefault.every((a) => a === "device" || a === "account" || a === "self"), `${thing} is private by default`);
    }
  });
});
