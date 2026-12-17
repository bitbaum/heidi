import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { CHALLENGE_MS } from "./challenge.ts";
import { answerOf, laidOut, optionCount } from "./questions.ts";
import { GRACE_MS, ROOM_IDLE_MS, ROOM_MAX_PLAYERS } from "./room.ts";
import { QUESTION_MS } from "./scoring.ts";
import * as store from "./store.ts";
import { answerRoom, challengeBoard, challengeItem, challengePlayers, challengeToPlay, createChallenge, createRoom, hostAction, joinRoom, pollRoom, submitChallenge } from "./service.ts";
import { playedPush, tellCreator, type Send } from "./notify.ts";
import { EVERYTHING, playItem } from "./subject.ts";
import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";

const DATA = courseData(ACTIVE_COURSE.id);

/**
 * Practising together against a real Postgres (in process), with the schema
 * built from the migration files the deploy applies. Every call is given its
 * `now`; nothing here reads a clock.
 */
describe("practising together, in the database", () => {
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

  const T0 = Date.parse("2026-12-03T10:00:00Z");

  /** The right answer to the open question, as the server lays it out. */
  async function rightChoice(code: string, now: number): Promise<number> {
    const room = (await store.readRoom(run, code, now))!;
    return answerOf(laidOut(playItem(room.itemIds[room.q]!, DATA)!, room.seed, room.q));
  }

  test("a full round: join, three questions, points for right and fast, podium", async () => {
    const made = (await createRoom(run, DATA, EVERYTHING, 3, T0))!;
    assert.match(made.code, /^\d{6}$/);
    const host = made.hostSecret;

    const first = await pollRoom(run, made.code, { v: null, host }, T0);
    assert.equal(first.kind, "view");
    if (first.kind !== "view") return;
    assert.equal(first.view.phase, "lobby");
    assert.equal(first.view.total, 3);
    assert.equal(first.host, true);

    // Nobody in the room yet: the host cannot start.
    assert.deepEqual(await hostAction(run, made.code, host, "start", T0), { ok: false, error: "not-now" });

    const anna = await joinRoom(run, made.code, "Anna", T0 + 1);
    const bo = await joinRoom(run, made.code, "Bo", T0 + 2);
    assert.ok(anna.ok && bo.ok);
    if (!anna.ok || !bo.ok) return;
    assert.deepEqual(await joinRoom(run, made.code, "Anna", T0 + 3), { ok: false, error: "taken" });

    // The host sees both names; a phone that is up to date gets nothing.
    const lobby = await pollRoom(run, made.code, { v: first.view.v, host }, T0 + 4);
    assert.equal(lobby.kind, "view");
    if (lobby.kind !== "view") return;
    assert.deepEqual(lobby.view.names, ["Anna", "Bo"]);
    assert.deepEqual(await pollRoom(run, made.code, { v: lobby.view.v, token: anna.token }, T0 + 5), { kind: "same" });

    // A stranger's secret moves nothing.
    assert.deepEqual(await hostAction(run, made.code, anna.token, "start", T0 + 6), { ok: false, error: "forbidden" });
    assert.deepEqual(await hostAction(run, made.code, host, "start", T0 + 10), { ok: true });
    assert.deepEqual(await hostAction(run, made.code, host, "start", T0 + 10), { ok: false, error: "not-now" }, "a double press moves the room once");

    for (let q = 0; q < 3; q++) {
      const opened = (await store.readRoom(run, made.code, T0 + 10 + q * 60_000))!;
      const at = opened.openedAt!;
      const right = await rightChoice(made.code, at);
      const view = await pollRoom(run, made.code, { v: null, token: anna.token }, at + 100);
      assert.equal(view.kind, "view");
      if (view.kind !== "view") return;
      assert.equal(view.view.phase, "question");
      assert.equal(view.view.q, q);
      assert.equal(view.view.answer, undefined, "no answer while the question is open");
      assert.ok(view.view.remainingMs > QUESTION_MS - 200);

      // Anna right in 2 s; Bo wrong in 1 s (or, on the last question, not at all).
      assert.deepEqual(await answerRoom(run, made.code, anna.token, q, right, at + 2_000), { ok: true, counted: true });
      assert.deepEqual(await answerRoom(run, made.code, anna.token, q, right, at + 2_500), { ok: true, counted: false }, "a second tap counts nothing");
      // The host's count moves without moving the version.
      const count = await pollRoom(run, made.code, { v: view.view.v, host }, at + 2_600);
      assert.deepEqual(count, { kind: "count", answered: 1, players: 2 });
      if (q < 2) {
        const wrong = (right + 1) % optionCount(view.view.question!);
        await answerRoom(run, made.code, bo.token, q, wrong, at + 1_000);
        // Everybody answered: the question closed at once.
        assert.equal((await store.readRoom(run, made.code, at + 3_000))!.phase, "reveal");
      } else {
        // Bo never answers: the next poll after the clock closes it.
        assert.equal((await store.readRoom(run, made.code, at + 3_000))!.phase, "question");
        assert.deepEqual(await answerRoom(run, made.code, bo.token, q, 0, at + QUESTION_MS + GRACE_MS), { ok: false, error: "closed" });
        await pollRoom(run, made.code, { v: null }, at + QUESTION_MS + GRACE_MS);
      }
      const revealed = await pollRoom(run, made.code, { v: null, token: bo.token }, at + QUESTION_MS + GRACE_MS + 10);
      assert.equal(revealed.kind, "view");
      if (revealed.kind !== "view") return;
      assert.equal(revealed.view.phase, "reveal");
      assert.equal(revealed.view.answer, right);
      assert.equal(revealed.view.counts![right], 1);
      assert.equal(revealed.view.counts!.reduce((a, b) => a + b, 0), q < 2 ? 2 : 1);
      assert.equal(revealed.view.me!.right, false);
      assert.equal(revealed.view.me!.points, 0);
      assert.deepEqual(await hostAction(run, made.code, host, "next", at + 40_000), { ok: true });
    }

    const podium = await pollRoom(run, made.code, { v: null, token: anna.token }, T0 + 300_000);
    assert.equal(podium.kind, "view");
    if (podium.kind !== "view") return;
    assert.equal(podium.view.phase, "podium");
    assert.deepEqual(podium.view.board!.map((b) => b.nickname), ["Anna", "Bo"]);
    assert.equal(podium.view.board![0]!.score, 3 * 980, "three right answers in 2 s of 20: 800 + 180 each");
    assert.equal(podium.view.me!.rank, 1);
    assert.deepEqual(await joinRoom(run, made.code, "Late", T0 + 300_001), { ok: false, error: "over" });
  });

  test("a room holds fifty, and is gone two hours after anybody touched it", async () => {
    const made = (await createRoom(run, DATA, EVERYTHING, 3, T0))!;
    for (let i = 0; i < ROOM_MAX_PLAYERS; i++) assert.ok((await joinRoom(run, made.code, `P${i}`, T0 + i)).ok);
    assert.deepEqual(await joinRoom(run, made.code, "One too many", T0 + 100), { ok: false, error: "full" });

    const last = T0 + ROOM_MAX_PLAYERS - 1;
    assert.equal((await pollRoom(run, made.code, { v: null }, last + ROOM_IDLE_MS)).kind, "view");
    assert.deepEqual(await pollRoom(run, made.code, { v: null }, last + ROOM_IDLE_MS + 1), { kind: "gone" });
    const [{ n }] = (await run(`SELECT count(*)::int AS n FROM play_room_players WHERE room_code = $1`, [made.code])) as [{ n: number }];
    assert.equal(n, 0, "its players went with it");
  });

  test("making a room sweeps the idle ones", async () => {
    const old = (await createRoom(run, DATA, EVERYTHING, 3, T0))!;
    await createRoom(run, DATA, EVERYTHING, 3, T0 + ROOM_IDLE_MS + 60_000);
    assert.equal((await run(`SELECT code FROM play_rooms WHERE code = $1`, [old.code])).length, 0);
  });

  test("a size that is not offered, or a subject without the questions, makes no room", async () => {
    assert.equal(await createRoom(run, DATA, EVERYTHING, 7, T0), null);
    assert.equal(await createRoom(run, DATA, EVERYTHING, "10", T0), null);
  });

  test("a listening challenge (G02): the same link and marking, its format kept, each question with the line it plays", async () => {
    const made = (await createChallenge(run, DATA, EVERYTHING, T0, "listen"))!;
    const play = (await challengeToPlay(run, made.id, T0 + 1))!;
    assert.equal(play.format, "listen");
    assert.equal(play.subject, "all", "the page reads the subject without the format");
    assert.equal(play.questions.length, 10);
    assert.equal(play.cues?.length, 10);
    for (const [i, cue] of play.cues!.entries()) {
      assert.ok(cue, `question ${i} plays a line`);
      assert.equal((play.questions[i] as { answer?: number }).answer, -1, "still without its answer");
    }
    const stored = (await store.readChallenge(run, made.id, T0))!;
    const key = stored.itemIds.map((id, i) => answerOf(laidOut(playItem(id, DATA)!, stored.seed, i)));
    const done = await submitChallenge(run, made.id, { nickname: "Ear", picks: key, ms: 60_000, ranked: true }, T0 + 2);
    assert.ok(done.ok && done.result.right === 10);
    // A challenge to read has no cues, and its subject column is as before.
    const read = (await createChallenge(run, DATA, EVERYTHING, T0))!;
    const readPlay = (await challengeToPlay(run, read.id, T0 + 1))!;
    assert.equal(readPlay.format, "read");
    assert.equal(readPlay.cues, undefined);
    assert.equal((await store.readChallenge(run, read.id, T0))!.subject, "all");
  });

  test("a challenge: two players, marked on the server, a board by right answers then time", async () => {
    const made = (await createChallenge(run, DATA, EVERYTHING, T0))!;
    const play = (await challengeToPlay(run, made.id, T0 + 1))!;
    assert.equal(play.questions.length, 10);
    for (const q of play.questions) {
      if (q.kind === "verify") assert.equal(q.truth, "");
      else assert.equal(q.answer, -1, "the questions travel without their answers");
    }
    // The key, as the server lays it out.
    const stored = (await store.readChallenge(run, made.id, T0))!;
    const key = stored.itemIds.map((id, i) => answerOf(laidOut(playItem(id, DATA)!, stored.seed, i)));

    const allRight = await submitChallenge(run, made.id, { nickname: "Anna", picks: key, ms: 95_000, ranked: true }, T0 + 2);
    const someWrong = key.map((k, i) => (i < 3 ? (k === 0 ? 1 : 0) : k));
    const bo = await submitChallenge(run, made.id, { nickname: "Bo", picks: someWrong, ms: 40_000, ranked: true }, T0 + 3);
    assert.ok(allRight.ok && bo.ok);
    if (!allRight.ok || !bo.ok) return;
    assert.equal(allRight.result.right, 10);
    assert.equal(bo.result.right, 7);
    assert.deepEqual(bo.result.answers.slice(0, 4), [false, false, false, true]);
    assert.deepEqual(bo.board.map((b) => [b.nickname, b.right, b.rank]), [["Anna", 10, 1], ["Bo", 7, 2]], "right answers first, whatever the time");
    assert.equal(bo.board[1]!.mine, true);

    // Same score: the quicker one first.
    const cleo = await submitChallenge(run, made.id, { nickname: "Cleo", picks: someWrong, ms: 30_000, ranked: true }, T0 + 4);
    assert.ok(cleo.ok);
    const board = (await challengeBoard(run, made.id, T0 + 5))!;
    assert.deepEqual(board.map((b) => b.nickname), ["Anna", "Cleo", "Bo"]);
    // …but the tie is visible: the same right answers, the same rank (G03).
    assert.deepEqual(board.map((b) => b.rank), [1, 2, 2], "time orders a tie, it does not break it");
    assert.equal(bo.result.unaided, 7, "«7 of 10 unaided»: a challenge offers no hint and no model");

    // Private play: marked, explained, and on no board.
    const quiet = await submitChallenge(run, made.id, { nickname: "Quiet", picks: key, ms: 1_000 }, T0 + 4);
    assert.ok(quiet.ok && quiet.result.right === 10 && quiet.result.ranked === false);
    if (quiet.ok) assert.ok(!quiet.board.some((b) => b.mine || b.nickname === "Quiet"), "private play produces no ranking");
    assert.ok(!(await challengeBoard(run, made.id, T0 + 5))!.some((b) => b.nickname === "Quiet"));

    // Wrong shapes are refused, not stored.
    assert.deepEqual(await submitChallenge(run, made.id, { nickname: "X", picks: [0, 1], ms: 1 }, T0), { ok: false, error: "bad-answers" });
    assert.deepEqual(await submitChallenge(run, made.id, { nickname: "X", picks: key.map(() => 9), ms: 1 }, T0), { ok: false, error: "bad-answers" });
    assert.deepEqual(await submitChallenge(run, made.id, { nickname: "X", picks: "0,1", ms: 1 }, T0), { ok: false, error: "bad-answers" });
    // No answer is an answer: -1.
    const blank = await submitChallenge(run, made.id, { nickname: "Dan", picks: key.map(() => -1), ms: 5 }, T0 + 6);
    assert.ok(blank.ok && blank.result.right === 0);
  });

  describe("a challenge made in another course than the deployment's (A06)", () => {
    const FLAGS = { HEIDI_MULTI_COURSE: process.env.HEIDI_MULTI_COURSE, HEIDI_COURSES_PREVIEW: process.env.HEIDI_COURSES_PREVIEW };
    before(() => {
      process.env.HEIDI_MULTI_COURSE = "1";
      process.env.HEIDI_COURSES_PREVIEW = "fr-ch";
    });
    after(() => {
      for (const [name, value] of Object.entries(FLAGS)) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
    });
    const FR = courseData("fr-ch");
    /** Every line of the default course's situations that the French course does not also have. */
    const zurichLines = (): string[] => {
      const own = new Set(FR.scenes.flatMap((scene) => scene.phrases.map((phrase) => phrase.target)));
      return DATA.scenes.flatMap((scene) => scene.phrases.map((phrase) => phrase.target)).filter((line) => !own.has(line));
    };

    test("plays in fr-ch for everybody, is marked against fr-ch's bank, and shows no Zurich line", async () => {
      const made = (await createChallenge(run, FR, EVERYTHING, T0))!;
      assert.ok(made, "fr-ch has a challenge's worth of questions");
      const stored = (await store.readChallenge(run, made.id, T0))!;
      assert.equal(stored.course, "fr-ch", "the row names the course it was made in");
      for (const id of stored.itemIds) {
        assert.ok(playItem(id, FR), `${id} is a question of fr-ch`);
        assert.equal(playItem(id, DATA), undefined, `${id} is not a question of the default course`);
      }

      const play = (await challengeToPlay(run, made.id, T0 + 1))!;
      assert.equal(play.course, "fr-ch", "the page renders it in fr-ch, whatever course the reader's pages are in");
      assert.equal(play.questions.length, 10);
      const shown = JSON.stringify(play.questions);
      for (const line of zurichLines()) assert.ok(!shown.includes(JSON.stringify(line)), `a Zurich line reached a fr-ch challenge: ${line}`);

      // Marked against fr-ch's bank: the key read from it scores ten of ten.
      const key = stored.itemIds.map((id, i) => answerOf(laidOut(playItem(id, FR)!, stored.seed, i)));
      const done = await submitChallenge(run, made.id, { nickname: "Léa", picks: key, ms: 30_000 }, T0 + 2);
      assert.ok(done.ok && done.result.right === 10, "every answer right by fr-ch's key");
      if (done.ok) for (const item of done.result.items) assert.ok(item.id.startsWith("fr-ch/"), `${item.id} explained from fr-ch`);
    });

    test("a fr-ch listening challenge: ten heard lines, each read by the course's voice, marked against fr-ch", async () => {
      const made = (await createChallenge(run, FR, EVERYTHING, T0, "listen"))!;
      assert.ok(made, "fr-ch has ten lines its voice can read");
      const stored = (await store.readChallenge(run, made.id, T0))!;
      const play = (await challengeToPlay(run, made.id, T0 + 1))!;
      assert.equal(play.format, "listen");
      assert.equal(play.questions.length, 10);
      const lines = new Set(FR.scenes.flatMap((scene) => scene.phrases.map((phrase) => phrase.target)));
      for (const [i, question] of play.questions.entries()) {
        assert.ok(play.cues?.[i], `question ${i} plays a line`);
        const said = (question as { said?: string }).said;
        assert.ok(said && lines.has(said), `question ${i} is about a fr-ch line: ${said}`);
        assert.equal(play.cues![i]!.bridge, undefined, "the meaning does not travel: it is the answer");
      }
      const key = stored.itemIds.map((id, i) => answerOf(laidOut(challengeItem(id, FR)!, stored.seed, i)));
      const done = await submitChallenge(run, made.id, { nickname: "Oreille", picks: key, ms: 40_000 }, T0 + 2);
      assert.ok(done.ok && done.result.right === 10, "every answer right by fr-ch's key");
      for (const id of stored.itemIds) assert.equal(challengeItem(id, DATA), undefined, `${id} is no question of the default course`);
    });

    test("a fr-ch round asks fr-ch questions on every phone", async () => {
      const made = (await createRoom(run, FR, EVERYTHING, 3, T0))!;
      const anna = await joinRoom(run, made.code, "Anna", T0 + 1);
      assert.ok(anna.ok);
      assert.deepEqual(await hostAction(run, made.code, made.hostSecret, "start", T0 + 2), { ok: true });
      const polled = await pollRoom(run, made.code, { v: null, token: anna.ok ? anna.token : null }, T0 + 3);
      assert.equal(polled.kind, "view");
      if (polled.kind === "view") assert.ok(polled.view.question?.id.startsWith("fr-ch/"), `${polled.view.question?.id} is fr-ch's`);
    });

    test("with the switch off, a fr-ch challenge is not served: gone, never played in the default course's bank", async () => {
      const made = (await createChallenge(run, FR, EVERYTHING, T0))!;
      process.env.HEIDI_MULTI_COURSE = "0";
      try {
        assert.equal(await challengeToPlay(run, made.id, T0 + 1), null);
        assert.deepEqual(await submitChallenge(run, made.id, { nickname: "X", picks: Array(10).fill(-1), ms: 1 }, T0 + 1), { ok: false, error: "gone" });
      } finally {
        process.env.HEIDI_MULTI_COURSE = "1";
      }
    });
  });

  test("a challenge stays within the course it was made in: one made for another course is not played here", async () => {
    const made = (await createChallenge(run, DATA, EVERYTHING, T0))!;
    const stored = (await store.readChallenge(run, made.id, T0))!;
    // Every question and every option comes from this course's own bank.
    for (const id of stored.itemIds) assert.ok(playItem(id, DATA), `${id} is a question of the active course`);
    await run(`UPDATE play_challenges SET course = 'other-course' WHERE id = $1`, [made.id]);
    assert.equal(await challengeToPlay(run, made.id, T0 + 1), null);
    assert.deepEqual(await submitChallenge(run, made.id, { nickname: "X", picks: stored.itemIds.map(() => -1), ms: 1 }, T0 + 1), { ok: false, error: "gone" });
  });

  test("a challenge is gone after thirty days, with its players, and making one sweeps the old", async () => {
    const made = (await createChallenge(run, DATA, EVERYTHING, T0))!;
    const stored = (await store.readChallenge(run, made.id, T0))!;
    await submitChallenge(run, made.id, { nickname: "Anna", picks: stored.itemIds.map(() => -1), ms: 1 }, T0);
    assert.ok(await challengeToPlay(run, made.id, T0 + CHALLENGE_MS));
    assert.equal(await challengeToPlay(run, made.id, T0 + CHALLENGE_MS + 1), null);
    assert.equal((await run(`SELECT id FROM play_challenge_players WHERE challenge_id = $1`, [made.id])).length, 0);

    const old = (await createChallenge(run, DATA, EVERYTHING, T0))!;
    await createChallenge(run, DATA, EVERYTHING, T0 + CHALLENGE_MS + 60_000);
    assert.equal((await run(`SELECT id FROM play_challenges WHERE id = $1`, [old.id])).length, 0);
    assert.deepEqual(await submitChallenge(run, old.id, { nickname: "Late", picks: [], ms: 1 }, T0 + CHALLENGE_MS + 61_000), { ok: false, error: "gone" });
  });

  test("the loop: the maker's own go is marked by their secret, the others are measured against it, and the maker is told", async () => {
    const made = (await createChallenge(run, DATA, EVERYTHING, T0, "read", "actor-maker"))!;
    assert.match(made.creatorSecret, /^[A-Za-z0-9_-]{32}$/);
    const stored = (await store.readChallenge(run, made.id, T0))!;
    assert.equal(stored.creatorActor, "actor-maker");
    assert.notEqual(stored.creatorHash, made.creatorSecret, "only the hash is kept");
    const key = stored.itemIds.map((id, i) => answerOf(laidOut(playItem(id, DATA)!, stored.seed, i)));
    const wrong = (n: number) => key.map((k, i) => (i < n ? (k === 0 ? 1 : 0) : k));

    await run(`INSERT INTO push_subscriptions (endpoint, actor_id, p256dh, auth, locale) VALUES ('https://push.example/a', 'actor-maker', 'p', 'a', 'de'), ('https://push.example/gone', 'actor-maker', 'p', 'a', 'en')`, []);
    const sent: { endpoint: string; title: string; body: string }[] = [];
    const send: Send = async (subscription, payload) => {
      sent.push({ endpoint: subscription.endpoint, title: payload.title, body: payload.body });
      return subscription.endpoint.endsWith("gone") ? { ok: false, dead: true } : { ok: true, dead: false };
    };

    // The maker plays first, privately: marked as the maker, nobody told.
    const maker = await submitChallenge(run, made.id, { nickname: "Max", picks: wrong(2), ms: 50_000, creatorSecret: made.creatorSecret }, T0 + 1);
    assert.ok(maker.ok);
    if (!maker.ok) return;
    assert.equal(maker.played.creator, true);
    assert.equal(maker.rival, null, "nobody else has played yet");
    assert.equal(await tellCreator(run, maker.played, send, T0 + 1), 0, "the maker is not told about their own go");
    assert.equal((await store.creatorEntry(run, made.id))?.right, 8);

    // Somebody else, on the board: compared with the best on the board, since the maker's go is private (G03).
    const anna = await submitChallenge(run, made.id, { nickname: "Anna", picks: wrong(1), ms: 40_000, ranked: true }, T0 + 2);
    assert.ok(anna.ok);
    if (!anna.ok) return;
    assert.equal(anna.played.creator, false);
    assert.equal(anna.rival, null, "the private maker is not shown, and Anna is the only one on the board");
    // A wrong secret is just a player.
    const fake = await submitChallenge(run, made.id, { nickname: "Fake", picks: wrong(3), ms: 1, ranked: true, creatorSecret: "x".repeat(32) }, T0 + 3);
    assert.ok(fake.ok && !fake.played.creator);
    if (fake.ok) assert.deepEqual(fake.rival, { nickname: "Anna", right: 9, creator: false });

    // The maker is told on each of their browsers, in its language, with the score against their own; a dead browser is forgotten.
    assert.equal(await tellCreator(run, anna.played, send, T0 + 2), 1);
    assert.deepEqual(sent.map((s) => s.endpoint), ["https://push.example/a", "https://push.example/gone"]);
    assert.ok(sent[0]!.title.includes("Anna") && sent[0]!.body.includes("9") && sent[0]!.body.includes("8"), JSON.stringify(sent[0]));
    assert.equal((await run(`SELECT endpoint FROM push_subscriptions WHERE actor_id = 'actor-maker'`, [])).length, 1);

    // A player who kept their go private is told about without name or score.
    const quiet = await submitChallenge(run, made.id, { nickname: "Quiet", picks: key, ms: 1 }, T0 + 4);
    assert.ok(quiet.ok);
    if (!quiet.ok) return;
    const told = playedPush("en", quiet.played, 8);
    assert.ok(!told.title.includes("Quiet") && !told.body.includes("10"), JSON.stringify(told));
    assert.match(told.url, new RegExp(`/play/c/${made.id}$`));

    // When the maker is on the board, they are the one to beat.
    await run(`UPDATE play_challenge_players SET ranked = true WHERE challenge_id = $1 AND creator`, [made.id]);
    const bo = await submitChallenge(run, made.id, { nickname: "Bo", picks: wrong(4), ms: 1, ranked: true }, T0 + 5);
    assert.ok(bo.ok);
    if (bo.ok) assert.deepEqual(bo.rival, { nickname: "Max", right: 8, creator: true });

    // Every go counts for «N new players», private ones too; a challenge that is gone has none.
    assert.equal(await challengePlayers(run, made.id, T0 + 6), 5);
    assert.equal(await challengePlayers(run, "nonexistent1", T0 + 6), null);

    // Push that fails outright never reaches the player: it ends in tellCreator.
    const broken: Send = async () => {
      throw new Error("down");
    };
    assert.equal(await tellCreator(run, bo.ok ? bo.played : anna.played, broken, T0 + 6), 0);

    // A challenge made signed out has nobody to tell.
    const anon = (await createChallenge(run, DATA, EVERYTHING, T0))!;
    const one = await submitChallenge(run, anon.id, { nickname: "Z", picks: key.map(() => -1), ms: 1, ranked: true }, T0 + 1);
    assert.ok(one.ok);
    if (one.ok) assert.equal(await tellCreator(run, one.played, send, T0 + 1), 0);
  });
});
