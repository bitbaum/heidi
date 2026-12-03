import { QUESTION_MS } from "./scoring.ts";

/**
 * A live round, as a state machine with no clock of its own.
 *
 *   lobby ──start──▶ question ──(time up | all answered | host)──▶ reveal
 *                       ▲                                           │
 *                       └──────────────next (more left)─────────────┤
 *                                                                   ▼
 *                                                       podium ◀─next (last)
 *
 * NOTHING HERE RUNS ON A TIMER. The app is one small box, and the fleet's rule
 * is that nothing spends in the background; there is not even anything to
 * spend here, but a timer per room is still a thing that runs when nobody is
 * looking. So a question whose time is up is closed by the next request that
 * notices it (`timeUp`): every phone polls about once a second, so that is
 * within a second of the clock. A room nobody has touched for `ROOM_IDLE_MS`
 * is gone the next time anybody asks for it, and swept when a new room is made.
 *
 * Pure: every function is given `now`.
 */

export const PHASES = ["lobby", "question", "reveal", "podium"] as const;
export type Phase = (typeof PHASES)[number];

/** A room on one small box: a class, a team, a care home's shift. */
export const ROOM_MAX_PLAYERS = 50;

/** A room nobody has touched for this long is over. */
export const ROOM_IDLE_MS = 2 * 60 * 60_000;

/** How many questions a host can pick. Three is a taste; ten is a quarter of an hour. */
export const ROUND_SIZES = [3, 5, 10] as const;
export const DEFAULT_ROUND_SIZE = 10;

/**
 * After the clock, a second more before the question closes: an answer tapped
 * at 19.9 s on a phone is still on the wire. Points are still counted from the
 * time it arrived (`scoring.ts`), so the second earns nobody anything.
 */
export const GRACE_MS = 1_000;

/** The headers a phone proves itself with: the host's secret, or a player's. */
export const HOST_HEADER = "x-play-host";
export const PLAYER_HEADER = "x-play-token";

/** How often a phone asks whether anything changed. */
export const POLL_MS = 1_200;

/** What a request needs to know about a room to decide anything. One row. */
export type RoomHead = {
  phase: Phase;
  /** The question on screen, counted from 0. */
  q: number;
  total: number;
  /** When the current question opened (epoch ms), while there is one. */
  openedAt: number | null;
  touchedAt: number;
  version: number;
};

export function isPhase(value: unknown): value is Phase {
  return typeof value === "string" && (PHASES as readonly string[]).includes(value);
}

/** Whether the room has been left alone long enough to be over. */
export function idle(head: Pick<RoomHead, "touchedAt">, now: number): boolean {
  return now - head.touchedAt > ROOM_IDLE_MS;
}

/** Whether the open question's time, and its grace, have run out. */
export function timeUp(head: Pick<RoomHead, "phase" | "openedAt">, now: number): boolean {
  return head.phase === "question" && head.openedAt !== null && now >= head.openedAt + QUESTION_MS + GRACE_MS;
}

/** What is left of the question's clock, in ms; 0 outside a question. Said by the server, so phones agree. */
export function remainingMs(head: Pick<RoomHead, "phase" | "openedAt">, now: number): number {
  if (head.phase !== "question" || head.openedAt === null) return 0;
  return Math.max(0, head.openedAt + QUESTION_MS - now);
}

/** Whether an answer arriving now still counts. */
export function accepting(head: Pick<RoomHead, "phase" | "openedAt">, now: number): boolean {
  return head.phase === "question" && head.openedAt !== null && !timeUp(head, now);
}

export type HostAction = "start" | "reveal" | "next";
export const HOST_ACTIONS: readonly HostAction[] = ["start", "reveal", "next"];

/**
 * Where a host's button takes the room, or null when it does not apply from
 * here (pressing «next» twice, two host tabs at once). The caller writes it
 * only if the room is still where it read it (`version`), so a double press
 * moves the room once.
 */
export function hostStep(head: Pick<RoomHead, "phase" | "q" | "total">, action: HostAction): Pick<RoomHead, "phase" | "q"> | null {
  switch (action) {
    case "start":
      return head.phase === "lobby" && head.total > 0 ? { phase: "question", q: 0 } : null;
    case "reveal":
      return head.phase === "question" ? { phase: "reveal", q: head.q } : null;
    case "next":
      if (head.phase !== "reveal") return null;
      return head.q + 1 < head.total ? { phase: "question", q: head.q + 1 } : { phase: "podium", q: head.q };
  }
}

/** Whether somebody can still join: before the podium, and while there is room. */
export function canJoin(head: Pick<RoomHead, "phase">, players: number): boolean {
  return head.phase !== "podium" && players < ROOM_MAX_PLAYERS;
}

/** A room code: six digits, what a person can read off a projector and type on a phone. */
export function isRoomCode(value: unknown): value is string {
  return typeof value === "string" && /^\d{6}$/.test(value);
}

/** A new code from a random number in [0, 1). */
export function roomCode(random: () => number): string {
  return String(Math.floor(random() * 1_000_000)).padStart(6, "0");
}
