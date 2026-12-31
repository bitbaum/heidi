import { randomInt } from "node:crypto";
import { servedCourseData, type CourseData } from "../../course/data.ts";
import type { Run } from "../../db/run.ts";
import { clampMs, challengeId, hashSecret, looksLikeSecret, newSecret, newSeed } from "./challenge.ts";
import { rivalFor, type Rival } from "./loop.ts";
import { answerOf, blind, CHALLENGE_SIZE, drawQuestions, isOption, laidOut, type PlayItem } from "./questions.ts";
import { accepting, hostStep, idle, roomCode, timeUp, ROUND_SIZES, type HostAction } from "./room.ts";
import { points } from "./scoring.ts";
import { assistOf, unaided } from "../mastery/assist.ts";
import * as store from "./store.ts";
import { playablePool, playItem, subjectKey, type PlayCourse, type Subject } from "./subject.ts";
import { roomView, type RoomView } from "./view.ts";
import { cueOf, drawListening, heardLineItems, lineKey, listenableLines, parseStored, storedSubject, type ChallengeFormat, type Cue, type HeardLine } from "./listening.ts";
import { voicesOf } from "../review/recordings.ts";
import { sceneById, type DisplayScene } from "../../situations/display.ts";
import { courseVoice, type VoiceReads } from "../../voice/read-aloud.ts";
import { listeningCandidates } from "../check/listening.ts";
import { inPack } from "../../variety/scope.ts";
import { fieldsFor } from "../../variety/fields.ts";
import { scopedId } from "../../course/registry.ts";
import type { QuestionItem } from "../practice/types.ts";

/**
 * Practising together, as the routes call it: each function is one request's
 * work, given the database (`Run`) and the time. The routes add the rate
 * limits and the HTTP; `store.ts` holds the statements; this decides.
 *
 * IN WHICH COURSE (A06). A challenge or a round is made in the course of the
 * request that makes it (the caller hands in its `CourseData`), and that
 * course is written on the row. Everything after reads the row's course,
 * never the reader's: a challenge made in one course plays, is marked and is
 * heard in that course for everybody who opens the link, whatever course
 * their own pages are in. A row whose course this deployment does not serve
 * reads as gone (`servedCourseData`), never as another course's questions.
 */

/** What a game needs of the course it is played in: the bank and pools, the situations and their runs, and the course's id for the row and the voices. */
export type GameCourse = PlayCourse & Pick<CourseData, "course" | "scenes" | "runScenes">;

/** The course a stored challenge or round names, when this deployment serves it. */
const courseOfRow = (row: { course: string }): GameCourse | null => servedCourseData(row.course);

// ---------------------------------------------------------------- challenges

/**
 * What a player is told after handing in: the score, right or wrong per
 * question, the key, and the questions WHOLE (`items`), so the results can
 * explain each answer (`Explanation`): high-information feedback teaches far
 * more than right/wrong alone (Wisniewski, Zierer & Hattie 2020: d = 0.99
 * against 0.46). Sent only after the answers are in, so nothing is given away.
 */
export type ChallengeResult = {
  right: number;
  /**
   * Right answers given unaided (`mastery/assist.ts`): «8 of 10 unaided». A
   * challenge offers no hint and no model, and every answer is one tap among
   * options, so every player of one challenge plays under the same
   * assistance setting, the same questions and the same scoring rule: the
   * only comparison G03 allows.
   */
  unaided: number;
  answers: boolean[];
  key: number[];
  items: PlayItem[];
  /** The player chose the board. False: private play, no rank anywhere. */
  ranked: boolean;
};

/**
 * The board: the players who chose it, by right answers. EQUAL RIGHT ANSWERS
 * SHARE A RANK (G03: ties are visible): the time only orders a tie within it,
 * and the page says so, rather than silently breaking it.
 */
export type ChallengeBoard = { nickname: string; right: number; ms: number; rank: number; mine?: boolean }[];

/** How a challenge answer was given: one tap among options, no hint, no model. */
export const CHALLENGE_ASSIST = assistOf("choose");

/**
 * The lines of these scenes a person has said and somebody here approved,
 * as `scene:line` keys: what a listening challenge can play in a voice.
 */
async function recordedLines(run: Run, data: GameCourse, scenes: readonly string[]): Promise<Set<string>> {
  const out = new Set<string>();
  for (const id of new Set(scenes)) {
    const scene = sceneById(id, data.scenes);
    if (!scene) continue;
    const voices = await voicesOf(run, data.course.id, scene.id, scene.phrases.map((phrase) => phrase.target));
    for (const voice of voices) out.add(lineKey({ scene: scene.id, line: voice.line }));
  }
  return out;
}

/**
 * The heard lines of a course whose voice reads its lines, as questions
 * (`heardLineItems`): each line's fair three-way question where the listening
 * check would ask one, else the run's own choice of meanings. None in a
 * course whose voice cannot read its lines: there a line is heard only in a
 * person's recording, of the questions the course already has. Built once
 * per course.
 */
const heardItems = new WeakMap<object, readonly QuestionItem[]>();
function heardItemsOf(data: GameCourse): readonly QuestionItem[] {
  let found = heardItems.get(data);
  if (found) return found;
  const lines: HeardLine[] = [];
  if (courseVoice(data.pack).reads === "target") {
    lines.push(...inPack(data.pack, () => listeningCandidates(data.scenes)));
    for (const scene of data.runScenes) {
      for (const entry of scene.follow) {
        const said = scene.lines.find((l) => l.index === entry.line)?.target;
        if (entry.pick && said) lines.push({ scene: scene.id, line: entry.line, said, ...entry.pick });
      }
    }
  }
  found = heardLineItems(lines, (id) => scopedId(data.course, id));
  heardItems.set(data, found);
  return found;
}

/** The scenes a subject covers, or null for all of them: which heard lines a listening challenge on it may ask. */
function scenesOf(subject: Subject, data: GameCourse): ReadonlySet<string> | null {
  if (subject.kind === "all") return null;
  if (subject.kind === "scene") return new Set([subject.id]);
  if (subject.kind === "area") return new Set(data.domains.find((d) => d.id === subject.id)?.scenes.map((s) => s.id) ?? []);
  return new Set(fieldsFor(data.pack)[subject.id]?.scenes ?? []);
}

/** What a listening challenge on a subject draws from: the subject's questions, and the heard lines of its scenes. */
function listeningPool(subject: Subject, data: GameCourse): PlayItem[] {
  // No voice reads this course, not even a line's meaning, and nobody has recorded it: a question about a line is there to read.
  if (courseVoice(data.pack).reads === "none") return [];
  const scenes = scenesOf(subject, data);
  const heard = heardItemsOf(data).filter((item) => item.source.kind === "situation" && (!scenes || scenes.has(item.source.scene)));
  return [...playablePool(subject, data), ...heard];
}

/** Per course, per subject key: the page asks for every subject it offers, on every request. */
const listenable = new WeakMap<object, Map<string, boolean>>();

/**
 * Whether a listening challenge can be made on a subject: enough different
 * lines to ask by ear. The page offers the format only where it can, rather
 * than refusing it after the tap (a course whose voice reads nothing and
 * nobody has recorded has none).
 */
export function canListen(subject: Subject, data: GameCourse): boolean {
  let known = listenable.get(data);
  if (!known) listenable.set(data, (known = new Map()));
  const key = subjectKey(subject);
  let can = known.get(key);
  if (can === undefined) known.set(key, (can = listenableLines(listeningPool(subject, data)) >= CHALLENGE_SIZE));
  return can;
}

/** A question of a challenge by its id: the course's bank, or one of its heard lines. */
export function challengeItem(id: string, data: GameCourse): PlayItem | undefined {
  return playItem(id, data) ?? heardItemsOf(data).find((item) => item.id === id);
}

/**
 * A new challenge on a subject, or null when the subject has too few questions
 * for one. `listen` (G02): the questions are heard before they are read
 * (`listening.ts`), and the lines that can be heard are drawn first.
 */
export async function createChallenge(
  run: Run,
  /** The course of the request that makes it: the challenge is played in it, by everybody. */
  data: GameCourse,
  subject: Subject,
  now: number,
  format: ChallengeFormat = "read",
  /** The maker's actor id when they are signed in: their browsers are told when somebody plays it. */
  creatorActor?: string | null,
): Promise<{ id: string; creatorSecret: string } | null> {
  const seed = newSeed();
  let items: PlayItem[];
  if (format === "listen") {
    const pool = listeningPool(subject, data);
    const scenes = pool.flatMap((item) => cueOf(item)?.scene ?? []);
    items = drawListening(pool, seed, CHALLENGE_SIZE, await recordedLines(run, data, scenes), courseVoice(data.pack).reads);
  } else {
    items = drawQuestions(playablePool(subject, data), seed, CHALLENGE_SIZE);
  }
  if (items.length < CHALLENGE_SIZE) return null;
  const id = challengeId();
  // The maker's browser keeps this (`play/device.ts`) and hands it in with
  // its own go, which marks that go as the maker's. Only the hash is kept.
  const creatorSecret = newSecret();
  await store.saveChallenge(
    run,
    {
      id,
      course: data.course.id,
      subject: storedSubject(format, subjectKey(subject)),
      itemIds: items.map((i) => i.id),
      seed,
      creatorHash: hashSecret(creatorSecret),
      creatorActor: creatorActor ?? null,
    },
    now,
  );
  return { id, creatorSecret };
}

/**
 * What the screen needs to play a question by ear: the line, and for a reply
 * question the heard line's Standard German meaning, which the machine voice
 * reads when nobody has recorded the line. Never for a question about the
 * line's meaning: there the meaning is the answer. And never in a course whose
 * voice reads the line itself (`reads` "target"): nothing there reads the
 * meaning, and one sent along lets a player skip the listening.
 */
export type HeardCue = Cue & { bridge?: string };

export function heardCueOf(item: PlayItem, scenes: readonly DisplayScene[], reads: VoiceReads): HeardCue | null {
  const cue = cueOf(item);
  if (!cue) return null;
  if (item.kind !== "reply" || reads !== "meaning") return cue;
  const bridge = sceneById(cue.scene, scenes)?.phrases[cue.line]?.bridge;
  return bridge ? { ...cue, bridge } : cue;
}

/** The questions as everybody plays them, laid out by the challenge's seed. Missing ones (a pack changed) drop out. */
function challengeQuestions(data: GameCourse, itemIds: readonly string[], seed: number): { index: number; item: PlayItem }[] {
  return itemIds.flatMap((id, index) => {
    const item = challengeItem(id, data);
    return item ? [{ index, item: laidOut(item, seed, index) }] : [];
  });
}

/**
 * A challenge to play: the course it was made in, its subject and its
 * questions without their answers. The page renders it in that course
 * (`course`), so its lines carry that course's language and words.
 */
export async function challengeToPlay(run: Run, id: string, now: number) {
  const challenge = await store.readChallenge(run, id, now);
  if (!challenge) return null;
  // Made in a course this deployment does not serve: its questions and answer
  // rules belong to that course's bank, not to any served one (G01).
  const data = courseOfRow(challenge);
  if (!data) return null;
  const laid = challengeQuestions(data, challenge.itemIds, challenge.seed);
  const questions = laid.map(({ item }) => blind(item));
  const { format, subject } = parseStored(challenge.subject);
  // A listening challenge: what each question plays (`listening.ts`).
  const cues = format === "listen" ? laid.map(({ item }) => heardCueOf(item, data.scenes, courseVoice(data.pack).reads)) : undefined;
  return { id: challenge.id, course: data.course.id, subject, format, createdAt: challenge.createdAt, questions, ...(cues ? { cues } : {}) };
}

export function boardOf(entries: readonly store.ChallengeEntry[], mine?: string | null): ChallengeBoard {
  let rank = 0;
  return entries.map((entry, i) => {
    const before = entries[i - 1];
    if (!before || before.right !== entry.right) rank = i + 1;
    return { nickname: entry.nickname, right: entry.right, ms: entry.ms, rank, ...(mine && entry.id === mine ? { mine: true } : {}) };
  });
}

export async function challengeBoard(run: Run, id: string, now: number, mine?: string | null): Promise<ChallengeBoard | null> {
  if (!(await store.readChallenge(run, id, now))) return null;
  return boardOf(await store.challengeEntries(run, id), mine);
}

/** Who handed in, for the maker's notification (`notify.ts`): sent after the answer, never before it. */
export type Played = { challenge: string; nickname: string; right: number; total: number; ranked: boolean; creator: boolean };

export type SubmitOutcome =
  | { ok: true; entry: string; result: ChallengeResult; board: ChallengeBoard; rival: Rival | null; played: Played }
  | { ok: false; error: "gone" | "bad-answers" | "full" };

/**
 * A player hands in their answers: one chosen option per question, in order
 * (-1 for none). Marked here, against the pack, never by the browser.
 */
export async function submitChallenge(
  run: Run,
  id: string,
  given: { nickname: string; picks: unknown; ms: unknown; ranked?: unknown; creatorSecret?: unknown },
  now: number,
): Promise<SubmitOutcome> {
  const challenge = await store.readChallenge(run, id, now);
  const data = challenge ? courseOfRow(challenge) : null;
  if (!challenge || !data) return { ok: false, error: "gone" };
  const questions = challengeQuestions(data, challenge.itemIds, challenge.seed);
  const picks = given.picks;
  if (!Array.isArray(picks) || picks.length !== questions.length) return { ok: false, error: "bad-answers" };
  if (!picks.every((p, i) => p === -1 || isOption(questions[i]!.item, p))) return { ok: false, error: "bad-answers" };
  const key = questions.map(({ item }) => answerOf(item));
  const answers = picks.map((p, i) => p === key[i]);
  const ranked = given.ranked === true;
  const creator = Boolean(challenge.creatorHash) && looksLikeSecret(given.creatorSecret) && hashSecret(given.creatorSecret) === challenge.creatorHash;
  const entry = await store.addChallengeEntry(run, id, { nickname: given.nickname, answers, ms: clampMs(given.ms), ranked, creator }, now);
  if (!entry) return { ok: false, error: "full" };
  const entries = await store.challengeEntries(run, id);
  // Private play: the board as it stands, with no line of this player's in it.
  const board = boardOf(entries, ranked ? entry : null);
  const right = answers.filter(Boolean).length;
  const rival = rivalFor(entries, creator ? null : await store.creatorEntry(run, id), { entry, creator });
  return {
    ok: true,
    entry,
    result: { right, unaided: unaided(CHALLENGE_ASSIST) ? right : 0, answers, key, items: questions.map(({ item }) => item), ranked },
    board,
    rival,
    played: { challenge: id, nickname: given.nickname, right, total: answers.length, ranked, creator },
  };
}

/** How many have played a challenge, or null when it is gone: what the maker's browser compares with what it last saw. */
export async function challengePlayers(run: Run, id: string, now: number): Promise<number | null> {
  if (!(await store.readChallenge(run, id, now))) return null;
  return store.playerCount(run, id);
}

// --------------------------------------------------------------------- rooms

/** A live room in the course of the request that opens it: every phone that joins plays that course's questions. */
export async function createRoom(run: Run, data: GameCourse, subject: Subject, size: unknown, now: number): Promise<{ code: string; hostSecret: string } | null> {
  const total = (ROUND_SIZES as readonly unknown[]).includes(size) ? (size as number) : null;
  if (total === null) return null;
  const seed = newSeed();
  const items = drawQuestions(playablePool(subject, data), seed, total);
  if (items.length < total) return null;
  await store.sweepRooms(run, now);
  const hostSecret = newSecret();
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = roomCode(() => randomInt(0, 1_000_000) / 1_000_000);
    const saved = await store.saveRoom(
      run,
      { code, course: data.course.id, subject: subjectKey(subject), itemIds: items.map((i) => i.id), seed, hostHash: hashSecret(hostSecret) },
      now,
    );
    if (saved) return { code, hostSecret };
  }
  throw new Error("no free room code after 8 attempts");
}

export type PollOutcome =
  | { kind: "gone" }
  /** Nothing changed since `v`: the poll's cheap answer. */
  | { kind: "same" }
  /** Nothing changed for everybody, but the host's count of answers moves on its own. */
  | { kind: "count"; answered: number; players: number }
  | { kind: "view"; view: RoomView; host: boolean };

/**
 * A phone asks what changed since version `v`.
 *
 * One row read (`readRoom`). If the open question's clock has run out, this
 * request closes it (every phone may try; one succeeds) and reads again. If the
 * version is the phone's, that is the whole answer, except for the host during
 * a question, who also gets the count of answers so far. Otherwise the players
 * and the answers to the question on screen are read and the view is built.
 */
export async function pollRoom(run: Run, code: string, ask: { v: number | null; token?: string | null; host?: string | null }, now: number): Promise<PollOutcome> {
  let room = await store.readRoom(run, code, now);
  const data = room ? courseOfRow(room) : null;
  if (!room || !data) return { kind: "gone" };
  if (timeUp(room, now)) {
    await store.closeQuestion(run, code, room.q);
    room = await store.readRoom(run, code, now);
    if (!room) return { kind: "gone" };
  }
  const host = Boolean(ask.host) && hashSecret(ask.host!) === room.hostHash;
  if (ask.v === room.version) {
    if (host && room.phase === "question") return { kind: "count", ...(await store.answeredCount(run, code, room.q)) };
    return { kind: "same" };
  }
  const [players, answers, me] = await Promise.all([
    store.roomPlayers(run, code),
    room.phase === "question" || room.phase === "reveal" ? store.answersTo(run, code, room.q) : Promise.resolve([]),
    ask.token ? store.playerByToken(run, code, hashSecret(ask.token)) : Promise.resolve(null),
  ]);
  const item = room.itemIds[room.q] ? playItem(room.itemIds[room.q]!, data) : undefined;
  return { kind: "view", host, view: roomView({ room, players, answers, item, meId: me?.id, now }) };
}

export type JoinResult = { ok: true; token: string } | { ok: false; error: "gone" | "taken" | "full" | "over" };

export async function joinRoom(run: Run, code: string, nickname: string, now: number): Promise<JoinResult> {
  const room = await store.readRoom(run, code, now);
  if (!room) return { ok: false, error: "gone" };
  if (room.phase === "podium") return { ok: false, error: "over" };
  const token = newSecret();
  const joined = await store.joinRoom(run, code, nickname, hashSecret(token), now);
  return joined.ok ? { ok: true, token } : { ok: false, error: joined.reason };
}

export type HostResult = { ok: true } | { ok: false; error: "gone" | "forbidden" | "not-now" };

/** The host's buttons: start, close the question now, next question (or the podium after the last). */
export async function hostAction(run: Run, code: string, secret: string, action: HostAction, now: number): Promise<HostResult> {
  const room = await store.readRoom(run, code, now);
  if (!room) return { ok: false, error: "gone" };
  if (hashSecret(secret) !== room.hostHash) return { ok: false, error: "forbidden" };
  if (action === "start" && (await store.roomPlayers(run, code)).length === 0) return { ok: false, error: "not-now" };
  const to = hostStep(room, action);
  if (!to) return { ok: false, error: "not-now" };
  const moved = await store.moveRoom(run, code, room.version, to, now);
  return moved === null ? { ok: false, error: "not-now" } : { ok: true };
}

export type AnswerResult = { ok: true; counted: boolean } | { ok: false; error: "gone" | "forbidden" | "closed" | "bad-choice" };

/**
 * A player's tap. Marked and scored here: the time is when it ARRIVED minus
 * when the question opened, both by the server's clock. When it was the last
 * answer missing, the question closes at once.
 */
export async function answerRoom(run: Run, code: string, token: string, q: unknown, choice: unknown, now: number): Promise<AnswerResult> {
  const room = await store.readRoom(run, code, now);
  const data = room ? courseOfRow(room) : null;
  if (!room || !data || idle(room, now)) return { ok: false, error: "gone" };
  const player = await store.playerByToken(run, code, hashSecret(token));
  if (!player) return { ok: false, error: "forbidden" };
  if (q !== room.q || !accepting(room, now)) return { ok: false, error: "closed" };
  const raw = room.itemIds[room.q] ? playItem(room.itemIds[room.q]!, data) : undefined;
  if (!raw) return { ok: false, error: "closed" };
  const item = laidOut(raw, room.seed, room.q);
  if (!isOption(item, choice)) return { ok: false, error: "bad-choice" };
  const took = Math.max(0, now - (room.openedAt ?? now));
  const right = choice === answerOf(item);
  const { counted, everyone } = await store.answer(run, code, room.q, player.id, { choice, right, points: points(right, took), ms: took });
  if (counted && everyone) await store.closeQuestion(run, code, room.q);
  return { ok: true, counted };
}
