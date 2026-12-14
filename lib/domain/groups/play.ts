import { and, desc, eq, gte, inArray } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { groupChallenges, playChallengePlayers, playChallenges } from "../../db/schema.ts";

/**
 * Playing together in a group: a challenge made from the group's page is
 * posted in its chat, and the page shows the group's week of play and the
 * board of its latest challenge.
 *
 * WHY. Learning is social (owner, 2026-12-14): a group was a chat and a list
 * of situations. Now anybody in it can put ten questions in front of
 * everybody with one tap, and everybody sees who played. It is the same
 * challenge as `/play/c/<id>`: the same questions, the same board, the same
 * thirty days.
 *
 * WHAT IS SHOWN. The nicknames players typed on the board, as on the
 * challenge's own page, and counts. Never what anybody practises alone: a
 * group sees what was played in the group.
 */

/** The week a group's page counts. */
export const WEEK_MS = 7 * 86_400_000;

/** Challenges one person may post in one group in a day: enough to play, too few to flood the chat. */
export const CHALLENGES_A_DAY = 5;

/** How many rows of the latest board the group's page shows. */
export const BOARD_ROWS = 5;

export type Play = { challengeId: string; createdAt: number; plays: number };

export type GroupWeek = {
  /** Challenges made in the group in the last seven days. */
  challenges: number;
  /** Times they were played, by anybody with the link. */
  plays: number;
  /** The latest challenge still there, this week or before. */
  latest: { challengeId: string; createdAt: number } | null;
};

/** The week, from the group's challenges (any order). Pure. */
export function groupWeek(plays: readonly Play[], now: number): GroupWeek {
  const recent = plays.filter((p) => now - p.createdAt <= WEEK_MS && p.createdAt <= now);
  const latest = [...plays].sort((a, b) => b.createdAt - a.createdAt)[0];
  return {
    challenges: recent.length,
    plays: recent.reduce((n, p) => n + p.plays, 0),
    latest: latest ? { challengeId: latest.challengeId, createdAt: latest.createdAt } : null,
  };
}

type Database = typeof db;

export function groupPlayOn(database: Database) {
  return {
    /** Ties a challenge to the group it was made in. */
    async link(groupId: string, challengeId: string, actorId: string, now = new Date()): Promise<void> {
      await database.insert(groupChallenges).values({ groupId, challengeId, createdBy: actorId, createdAt: now }).onConflictDoNothing();
    },

    /** The group's challenges that still exist, newest first, with how often each was played. */
    async plays(groupId: string, limit = 50): Promise<Play[]> {
      const rows = await database
        .select({ challengeId: groupChallenges.challengeId, createdAt: groupChallenges.createdAt })
        .from(groupChallenges)
        .innerJoin(playChallenges, eq(playChallenges.id, groupChallenges.challengeId))
        .where(eq(groupChallenges.groupId, groupId))
        .orderBy(desc(groupChallenges.createdAt))
        .limit(limit);
      if (rows.length === 0) return [];
      const players = await database
        .select({ challengeId: playChallengePlayers.challengeId })
        .from(playChallengePlayers)
        .where(inArray(playChallengePlayers.challengeId, rows.map((r) => r.challengeId)));
      const count = new Map<string, number>();
      for (const p of players) count.set(p.challengeId, (count.get(p.challengeId) ?? 0) + 1);
      return rows.map((r) => ({ challengeId: r.challengeId, createdAt: r.createdAt.getTime(), plays: count.get(r.challengeId) ?? 0 }));
    },

    /** How many challenges this person made in the group since `since`: a limit, so a chat is not flooded. */
    async madeSince(groupId: string, actorId: string, since: Date): Promise<number> {
      const rows = await database
        .select({ id: groupChallenges.challengeId })
        .from(groupChallenges)
        .where(and(eq(groupChallenges.groupId, groupId), eq(groupChallenges.createdBy, actorId), gte(groupChallenges.createdAt, since)));
      return rows.length;
    },
  };
}

export const groupPlay = groupPlayOn(db);
