import { answerOf, blind, laidOut, optionCount, type PlayItem } from "./questions.ts";
import { remainingMs, type Phase } from "./room.ts";
import { ranked } from "./scoring.ts";
import type { RoomAnswer, RoomPlayer, StoredRoom } from "./store.ts";

/**
 * What a phone is told about a room, built from the one row and, when it
 * moved, the players and the answers to the question on screen.
 *
 * WHAT EACH SCREEN NEEDS AND NOTHING MORE. While a question is open, nobody
 * gets its answer (`blind`) and nobody sees what anybody else chose. Once it
 * closes, everybody gets the answer, how many chose each option (the host's
 * screen shows it; a phone may too) and the top of the board. Names of
 * everybody in the room are sent in the lobby only, where they are the point.
 */

/** How many lines of the board a phone shows after a question. */
export const BOARD_LINES = 5;
/** And on the podium screen, below the three. */
export const PODIUM_LINES = 10;

export type BoardLine = { nickname: string; score: number; rank: number };

export type RoomView = {
  v: number;
  code: string;
  phase: Phase;
  /** The question on screen, counted from 0. */
  q: number;
  total: number;
  subject: string;
  /** What is left of the question's clock, as the server counts it. */
  remainingMs: number;
  players: number;
  /** Everybody's nickname, in the lobby. */
  names?: string[];
  /** The question, without its answer while it is open. */
  question?: PlayItem;
  /** Once it has closed: the right answer, and how many chose each. */
  answer?: number;
  counts?: number[];
  answered?: number;
  board?: BoardLine[];
  /** This phone's player, when it has one. */
  me?: { nickname: string; score: number; rank: number; answered: boolean; choice?: number; right?: boolean; points?: number };
};

export function roomView(input: {
  room: StoredRoom;
  players: readonly RoomPlayer[];
  answers: readonly RoomAnswer[];
  item: PlayItem | undefined;
  meId?: string | null;
  now: number;
}): RoomView {
  const { room, players, answers, meId, now } = input;
  const item = input.item ? laidOut(input.item, room.seed, room.q) : undefined;
  const board = ranked(players.map((p) => ({ id: p.id, nickname: p.nickname, score: p.score })));
  const showing = room.phase === "question" || room.phase === "reveal";
  const closed = room.phase === "reveal";

  const view: RoomView = {
    v: room.version,
    code: room.code,
    phase: room.phase,
    q: room.q,
    total: room.total,
    subject: room.subject,
    remainingMs: remainingMs(room, now),
    players: players.length,
    answered: showing ? answers.length : undefined,
  };
  if (room.phase === "lobby") view.names = players.map((p) => p.nickname);
  if (showing && item) view.question = closed ? item : blind(item);
  if (closed && item) {
    view.answer = answerOf(item);
    const counts = Array.from({ length: optionCount(item) }, () => 0);
    for (const a of answers) if (a.choice >= 0 && a.choice < counts.length) counts[a.choice]! += 1;
    view.counts = counts;
  }
  if (closed || room.phase === "podium") {
    view.board = board.slice(0, room.phase === "podium" ? PODIUM_LINES : BOARD_LINES).map(({ nickname, score, rank }) => ({ nickname, score, rank }));
  }
  const mine = meId ? board.find((p) => p.id === meId) : undefined;
  if (mine) {
    const given = answers.find((a) => a.playerId === mine.id);
    view.me = {
      nickname: mine.nickname,
      score: mine.score,
      rank: mine.rank,
      answered: Boolean(given),
      ...(closed && given ? { choice: given.choice, right: given.right, points: given.points } : {}),
      ...(closed && !given ? { right: false, points: 0 } : {}),
    };
  }
  return view;
}
