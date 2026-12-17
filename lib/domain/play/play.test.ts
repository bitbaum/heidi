import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { cleanNickname, NICKNAME_MAX } from "./nickname.ts";
import { MAX_POINTS, QUESTION_MS, RIGHT_POINTS, points, ranked } from "./scoring.ts";
import { GRACE_MS, ROOM_IDLE_MS, ROOM_MAX_PLAYERS, accepting, canJoin, hostStep, idle, isRoomCode, remainingMs, roomCode, timeUp, type RoomHead } from "./room.ts";
import { CHALLENGE_MS, clampMs, challengeId, expired, hashSecret, isChallengeId, looksLikeSecret, newSecret } from "./challenge.ts";
import { answerOf, blind, CHALLENGE_SIZE, chosenIndex, drawQuestions, isPlayable, laidOut, optionCount, optionLabels } from "./questions.ts";
import { EVERYTHING, parseSubject, playablePool, playItem, scopeOf, subjectKey } from "./subject.ts";
import { markableInTest } from "../practice/mode.ts";
import { PACK_ITEMS } from "../practice/published.ts";
import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { decodePlayDevice, freshPlayers, madeChallenges, MADE_MAX, withMade, withNickname, withRoom, withSeen } from "./device.ts";
import { rivalFor, standing } from "./loop.ts";

const DATA = courseData(ACTIVE_COURSE.id);

describe("nicknames", () => {
  test("are trimmed, one space between words, and cut to the cap by characters", () => {
    assert.equal(cleanNickname("  Anna   Muster \n"), "Anna Muster");
    assert.equal(cleanNickname("x".repeat(40))!.length, NICKNAME_MAX);
    // 30 emoji: cut to 24 of them, none split into half a surrogate pair.
    const cut = cleanNickname("🙂".repeat(30))!;
    assert.equal(Array.from(cut).length, NICKNAME_MAX);
    assert.ok(Array.from(cut).every((c) => c === "🙂"));
  });

  test("lose control and direction-changing characters, and nothing left is no nickname", () => {
    assert.equal(cleanNickname("Ann‮a\u0007"), "Anna");
    assert.equal(cleanNickname("​ ​"), null);
    assert.equal(cleanNickname(""), null);
    assert.equal(cleanNickname(42), null);
    // Markup is text: kept as typed, rendered escaped by React.
    assert.equal(cleanNickname("<b>Bo</b>"), "<b>Bo</b>");
  });
});

describe("points", () => {
  test("a right answer is worth 800 to 1000: accuracy first, speed a small bonus", () => {
    assert.equal(points(true, 0), MAX_POINTS);
    assert.equal(points(true, QUESTION_MS / 2), 900);
    assert.equal(points(true, QUESTION_MS), RIGHT_POINTS);
    // Late inside the grace second, or a clock oddity: never below the base, never above all.
    assert.equal(points(true, QUESTION_MS + GRACE_MS), RIGHT_POINTS);
    assert.equal(points(true, -50), MAX_POINTS);
    assert.ok(points(true, 3_000) > points(true, 9_000));
  });

  test("a wrong answer is worth nothing, however fast", () => {
    assert.equal(points(false, 0), 0);
    assert.equal(points(false, 10_000), 0);
  });

  test("the board: more points first, ties share a rank, then the next rank skips", () => {
    const board = ranked([
      { id: "a", nickname: "A", score: 900 },
      { id: "b", nickname: "B", score: 2400 },
      { id: "c", nickname: "C", score: 2400 },
      { id: "d", nickname: "D", score: 0 },
    ]);
    assert.deepEqual(board.map((p) => [p.id, p.rank]), [["b", 1], ["c", 1], ["a", 3], ["d", 4]]);
    // Time orders an equal score (a challenge): quicker first, and then it is no tie.
    const timed = ranked([
      { id: "slow", nickname: "S", score: 8, ms: 90_000 },
      { id: "fast", nickname: "F", score: 8, ms: 60_000 },
    ]);
    assert.deepEqual(timed.map((p) => [p.id, p.rank]), [["fast", 1], ["slow", 2]]);
  });
});

describe("a room's states", () => {
  const head = (over: Partial<RoomHead> = {}): RoomHead => ({ phase: "lobby", q: 0, total: 3, openedAt: null, touchedAt: 0, version: 1, ...over });

  test("lobby → question → reveal → question … → podium, by the host's buttons", () => {
    assert.deepEqual(hostStep(head(), "start"), { phase: "question", q: 0 });
    assert.deepEqual(hostStep(head({ phase: "question" }), "reveal"), { phase: "reveal", q: 0 });
    assert.deepEqual(hostStep(head({ phase: "reveal", q: 0 }), "next"), { phase: "question", q: 1 });
    assert.deepEqual(hostStep(head({ phase: "reveal", q: 2 }), "next"), { phase: "podium", q: 2 });
  });

  test("a button that does not apply where the room is does nothing", () => {
    assert.equal(hostStep(head({ phase: "question" }), "start"), null);
    assert.equal(hostStep(head({ phase: "question" }), "next"), null, "next while a question is open: reveal first");
    assert.equal(hostStep(head({ phase: "reveal" }), "reveal"), null);
    assert.equal(hostStep(head({ phase: "podium" }), "next"), null);
    assert.equal(hostStep(head({ total: 0 }), "start"), null, "a room without questions cannot start");
  });

  test("a question closes when its time and the grace second are over, and not before", () => {
    const open = head({ phase: "question", openedAt: 1_000 });
    assert.equal(remainingMs(open, 1_000), QUESTION_MS);
    assert.equal(remainingMs(open, 1_000 + QUESTION_MS + 5), 0);
    assert.equal(accepting(open, 1_000 + QUESTION_MS + GRACE_MS - 1), true, "an answer on the wire at the buzzer still counts");
    assert.equal(timeUp(open, 1_000 + QUESTION_MS + GRACE_MS - 1), false);
    assert.equal(timeUp(open, 1_000 + QUESTION_MS + GRACE_MS), true);
    assert.equal(accepting(open, 1_000 + QUESTION_MS + GRACE_MS), false);
    assert.equal(timeUp(head({ phase: "reveal", openedAt: 0 }), 10 ** 12), false, "only an open question has a clock");
    assert.equal(remainingMs(head(), 5), 0);
  });

  test("a room idle for two hours is over; joining stops at the podium and at fifty", () => {
    assert.equal(idle(head({ touchedAt: 0 }), ROOM_IDLE_MS), false);
    assert.equal(idle(head({ touchedAt: 0 }), ROOM_IDLE_MS + 1), true);
    assert.equal(canJoin(head(), ROOM_MAX_PLAYERS - 1), true);
    assert.equal(canJoin(head(), ROOM_MAX_PLAYERS), false);
    assert.equal(canJoin(head({ phase: "question" }), 3), true, "late joiners play the rest");
    assert.equal(canJoin(head({ phase: "podium" }), 3), false);
  });

  test("codes are six digits, zero-padded", () => {
    assert.equal(roomCode(() => 0), "000000");
    assert.equal(roomCode(() => 0.0421), "042100");
    assert.equal(roomCode(() => 0.9999999), "999999");
    assert.ok(isRoomCode("123456"));
    for (const bad of ["12345", "1234567", "12a456", 123456, null]) assert.equal(isRoomCode(bad), false);
  });
});

describe("challenges", () => {
  test("run out after thirty days", () => {
    assert.equal(expired(0, CHALLENGE_MS), false);
    assert.equal(expired(0, CHALLENGE_MS + 1), true);
  });

  test("ids and secrets have the shapes the routes accept, and only hashes are compared", () => {
    for (let i = 0; i < 20; i++) {
      assert.ok(isChallengeId(challengeId()));
      assert.ok(looksLikeSecret(newSecret()));
    }
    assert.notEqual(newSecret(), newSecret());
    assert.equal(hashSecret("a"), hashSecret("a"));
    assert.match(hashSecret("a"), /^[0-9a-f]{64}$/);
    assert.equal(isChallengeId("../etc/passwd"), false);
  });

  test("a reported time is clamped to something storable", () => {
    assert.equal(clampMs(61_500.4), 61_500);
    assert.equal(clampMs(-5), 0);
    assert.equal(clampMs("12"), 60 * 60_000);
    assert.equal(clampMs(10 ** 12), 60 * 60_000);
  });
});

describe("the questions", () => {
  test("only what a test may ask, and each has a closed set of answers with one right", () => {
    const pool = playablePool(EVERYTHING, DATA);
    assert.ok(pool.length >= 100, `only ${pool.length} playable questions`);
    for (const item of pool) {
      assert.ok(markableInTest(item), `${item.kind} is not markable in a test`);
      const answer = answerOf(item);
      assert.ok(answer >= 0 && answer < optionCount(item), `${item.id}: answer ${answer} of ${optionCount(item)}`);
    }
    assert.equal(PACK_ITEMS.filter(isPlayable).length, PACK_ITEMS.filter(markableInTest).length, "every test kind can be played");
  });

  test("the same seed gives the same questions, in the same order, with the same option order", () => {
    const pool = playablePool(EVERYTHING, DATA);
    const a = drawQuestions(pool, 1234, CHALLENGE_SIZE).map((item, i) => laidOut(item, 1234, i));
    const b = drawQuestions(pool, 1234, CHALLENGE_SIZE).map((item, i) => laidOut(item, 1234, i));
    assert.equal(a.length, CHALLENGE_SIZE);
    assert.deepEqual(a, b);
    const c = drawQuestions(pool, 99, CHALLENGE_SIZE);
    assert.notDeepEqual(a.map((i) => i.id), c.map((i) => i.id));
    assert.ok(new Set(a.map((i) => i.kind)).size >= 3, "ten questions spread across kinds, not ten of one");
  });

  test("a question without its answer: nothing on it says which option is right", () => {
    const pool = playablePool(EVERYTHING, DATA);
    for (const kind of new Set(pool.map((i) => i.kind))) {
      const item = pool.find((i) => i.kind === kind)!;
      const hidden = blind(item);
      if (hidden.kind === "verify") {
        assert.equal(hidden.truth, "");
        assert.equal(hidden.correct, false);
      } else {
        assert.equal(hidden.answer, -1);
        assert.equal("listen" in hidden, false);
        assert.equal("slots" in hidden, false);
        const shown = (i: object) => ("options" in i ? i.options : "words" in i ? i.words : undefined);
        assert.deepEqual(shown(hidden), shown(item), "the options stay where they were");
      }
    }
  });

  test("what a test view reports maps back to the option index", () => {
    const words = { yes: "Stimmt", no: "Stimmt nicht" };
    // «Stimmt das?» is not asked in a game (`subject.ts`); the view still maps its two buttons, for the ledger items a run asks.
    const verify = PACK_ITEMS.find((i): i is Extract<typeof i, { kind: "verify" }> => i.kind === "verify")! as never;
    assert.equal(chosenIndex(verify, "Stimmt", words), 0);
    assert.equal(chosenIndex(verify, "Stimmt nicht", words), 1);
    assert.equal(chosenIndex(verify, "?", words), -1);
    assert.deepEqual(optionLabels(verify, words), ["Stimmt", "Stimmt nicht"]);
    const pick = playablePool(EVERYTHING, DATA).find((i) => i.kind === "pick")!;
    assert.equal(chosenIndex(pick, pick.options[1], words), 1);
  });

  test("subjects: everything, an area, a situation; anything else is refused", () => {
    assert.deepEqual(parseSubject(undefined, DATA.domains), EVERYTHING);
    assert.deepEqual(parseSubject("area:care", DATA.domains), { kind: "area", id: "care" });
    assert.equal(parseSubject("area:bakeries", DATA.domains), null);
    assert.equal(parseSubject("topic:x", DATA.domains), null);
    assert.equal(parseSubject({}, DATA.domains), null);
    assert.equal(subjectKey({ kind: "scene", id: "x" }), "scene:x");
    assert.equal(scopeOf({ kind: "area", id: "care" }, DATA).kind, "module", "an area is the practice page's own area scope");
    const care = playablePool({ kind: "area", id: "care" }, DATA);
    assert.ok(care.length >= CHALLENGE_SIZE, `care has only ${care.length} questions to play`);
    assert.ok(care.length < playablePool(EVERYTHING, DATA).length);
    assert.equal(playItem(care[0]!.id, DATA)?.id, care[0]!.id);
    assert.equal(playItem("no-such-question", DATA), undefined);
  });
});

describe("what this browser keeps", () => {
  const S = "s".repeat(32);
  test("a nickname and per-room secrets; anything malformed is dropped, not trusted", () => {
    const raw = JSON.stringify({ nickname: "  Anna ", rooms: { "123456": { host: S, at: 5 }, "12": { host: S, at: 5 }, "654321": { token: "short", at: 5 }, "111111": { token: S } } });
    assert.deepEqual(decodePlayDevice(raw), { nickname: "Anna", rooms: { "123456": { host: S, at: 5 } } });
    assert.equal(decodePlayDevice("not json"), null);
    assert.equal(decodePlayDevice("[]"), null);
  });

  test("adding a room drops the rooms past a room's life, and keeps the rest", () => {
    const device = { rooms: { "111111": { token: S, at: 0 }, "222222": { host: S, at: ROOM_IDLE_MS } } };
    const next = withRoom(device, "333333", { token: S }, ROOM_IDLE_MS + 10);
    assert.deepEqual(Object.keys(next.rooms).sort(), ["222222", "333333"]);
    assert.equal(withNickname(next, "Bo").nickname, "Bo");
  });

  test("the challenges this browser made: kept with their secret and what was seen, dropped after thirty days", () => {
    const A = "aaaaaaaaaaaa";
    const B = "bbbbbbbbbbbb";
    const made = withMade(withMade(null, A, { subject: "all", secret: S }, 0), B, { subject: "scene:apero" }, 10);
    assert.deepEqual(madeChallenges(made, 20).map((m) => m.id), [B, A], "newest first");
    const back = decodePlayDevice(JSON.stringify(made))!;
    assert.deepEqual(back.made, made.made, "the store reads what it writes");

    const seen = withSeen(back, A, 3)!;
    assert.equal(seen.made![A]!.seen, 3);
    assert.equal(freshPlayers(seen.made![A]!, 5), 2, "two new since the maker last looked");
    assert.equal(freshPlayers(seen.made![A]!, 2), 0);
    assert.equal(withSeen(seen, A, 1), seen, "seen never goes back");
    assert.equal(withSeen(seen, "cccccccccccc", 4), seen, "a challenge not made here is not tracked");

    // Thirty days on, the first is gone from the list and from the next write.
    assert.deepEqual(madeChallenges(seen, CHALLENGE_MS + 5).map((m) => m.id), [B]);
    assert.deepEqual(Object.keys(withMade(seen, "dddddddddddd", { subject: "all" }, CHALLENGE_MS + 5).made!).sort(), [B, "dddddddddddd"]);

    // Malformed entries are dropped, not trusted.
    const raw = JSON.stringify({ rooms: {}, made: { [A]: { subject: "all", seen: -2, at: 1, secret: "short" }, bad: { subject: "all", at: 1 }, [B]: { subject: "<x>", at: 1 } } });
    assert.deepEqual(decodePlayDevice(raw)!.made, { [A]: { subject: "all", seen: 0, at: 1 } });

    // A browser keeps the newest few.
    let many = null as ReturnType<typeof withMade> | null;
    for (let i = 0; i < MADE_MAX + 5; i++) many = withMade(many, `x${String(i).padStart(11, "0")}`, { subject: "all" }, i);
    assert.equal(Object.keys(many!.made!).length, MADE_MAX);
  });
});

describe("a challenge as a loop", () => {
  const entry = (id: string, right: number, extra: { ranked?: boolean; creator?: boolean } = {}) => ({
    id,
    nickname: id.toUpperCase(),
    right,
    ms: 1,
    answers: [],
    createdAt: 0,
    ranked: extra.ranked ?? true,
    ...(extra.creator ? { creator: true } : {}),
  });

  test("a player is measured against the maker on the board, else the best of the others", () => {
    const board = [entry("ana", 9), entry("me", 7), entry("max", 6, { creator: true })];
    assert.deepEqual(rivalFor(board, board[2]!, { entry: "me", creator: false }), { nickname: "MAX", right: 6, creator: true });
    assert.deepEqual(rivalFor(board, null, { entry: "me", creator: false }), { nickname: "ANA", right: 9, creator: false });
    // A maker who played privately is never compared in front of anybody (G03).
    const hidden = entry("max", 6, { ranked: false, creator: true });
    assert.deepEqual(rivalFor([board[0]!, board[1]!], hidden, { entry: "me", creator: false }), { nickname: "ANA", right: 9, creator: false });
    // The maker is measured against the best of the others.
    assert.deepEqual(rivalFor(board, null, { entry: "max", creator: true }), { nickname: "ANA", right: 9, creator: false });
    assert.equal(rivalFor([entry("me", 7)], null, { entry: "me", creator: false }), null, "nobody to compare with");
  });

  test("ahead, behind or level, and by how many", () => {
    assert.deepEqual(standing(8, 7), { kind: "ahead", by: 1 });
    assert.deepEqual(standing(5, 7), { kind: "behind", by: 2 });
    assert.deepEqual(standing(7, 7), { kind: "level", by: 0 });
  });
});
