import { and, desc, eq, or, sql } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { organisations, teamMatchPlays as plays, teamMatches as games } from "../../db/schema.ts";
import { MIN_FOR_AVERAGE } from "./store.ts";

/**
 * THE TEAM GAME: ten questions of the team's own course, each person once, on
 * their own phone, whenever they have five minutes. What counts is the TEAM'S
 * AVERAGE, so a team of five and a team of forty play each other fairly, and
 * a colleague who gets four right pulls nobody down by name.
 *
 * AGAINST OTHER TEAMS. The game is a link. Whoever is in another team and
 * plays behind it plays for that team, and the team is on the board from
 * then on: no invitation to accept, no account to connect. A team that plays
 * alone still has its average to beat next time.
 *
 * WHAT NOBODY SEES. Who got how many right: not the colleagues, not the lead,
 * not the other team. A team's average is shown only once three of its people
 * have played (`MIN_FOR_AVERAGE`): with two, an average is two people's
 * scores. Each person sees their own result and their team's average.
 *
 * WHAT THE OTHER TEAMS SEE. The team's name and its average. The page says so
 * before anybody plays.
 *
 * It ends after `MATCH_DAYS`; nothing runs to end it, the page reads the date.
 * The rows go when the challenge goes, thirty days after it was made.
 */
export const MATCH_DAYS = 7;
export const MATCH_MS = MATCH_DAYS * 86_400_000;

export type Match = { challengeId: string; orgId: string; endsAt: string; createdAt: string };

/** One team's plays, added up. */
export type Side = { orgId: string; name: string; players: number; right: number };

export type BoardRow = {
  orgId: string;
  name: string;
  players: number;
  /** Null until three have played. */
  mean: number | null;
  /** Among the teams with an average; equal averages share a rank. */
  rank: number | null;
  mine: boolean;
};

export function matchOver(match: Pick<Match, "endsAt">, now: Date): boolean {
  return now.getTime() >= Date.parse(match.endsAt);
}

/**
 * The board: teams with an average first, best first, then the teams still
 * short of three players. An average is rounded to a tenth before it is
 * compared, so two teams the page prints alike are never ranked apart.
 */
export function matchBoard(sides: readonly Side[], mine?: string | null): BoardRow[] {
  const rows = sides.map((s) => ({ orgId: s.orgId, name: s.name, players: s.players, mean: s.players >= MIN_FOR_AVERAGE ? Math.round((s.right / s.players) * 10) / 10 : null, mine: s.orgId === mine }));
  const scored = rows.filter((r) => r.mean !== null).sort((a, b) => b.mean! - a.mean! || b.players - a.players || a.name.localeCompare(b.name));
  const waiting = rows.filter((r) => r.mean === null).sort((a, b) => b.players - a.players || a.name.localeCompare(b.name));
  return [...scored.map((r) => ({ ...r, rank: 1 + scored.filter((o) => o.mean! > r.mean!).length })), ...waiting.map((r) => ({ ...r, rank: null }))];
}

/**
 * Who is ahead: the teams on rank one, when at least two teams have an
 * average. One name is a win, several a draw, none means there is nobody to
 * compare with yet.
 */
export function leaders(board: readonly BoardRow[]): BoardRow[] {
  const scored = board.filter((r) => r.rank !== null);
  return scored.length < 2 ? [] : scored.filter((r) => r.rank === 1);
}

/**
 * The team a person plays for: the one that started the game when they are
 * in it, else the first of theirs. Null for somebody in no team.
 */
export function sideOf(match: Pick<Match, "orgId">, mine: readonly { id: string }[]): string | null {
  return mine.find((o) => o.id === match.orgId)?.id ?? mine[0]?.id ?? null;
}

const matchOf = (row: typeof games.$inferSelect): Match => ({ challengeId: row.challengeId, orgId: row.orgId, endsAt: row.endsAt.toISOString(), createdAt: row.createdAt.toISOString() });

export function teamMatchesOn(database: typeof db) {
  return {
    /** A challenge becomes a team game, started by `orgId`. */
    async start(challengeId: string, orgId: string, now = new Date()): Promise<Match> {
      const [row] = await database.insert(games).values({ challengeId, orgId, createdAt: now, endsAt: new Date(now.getTime() + MATCH_MS) }).returning();
      return matchOf(row!);
    },

    async read(challengeId: string): Promise<Match | null> {
      const [row] = await database.select().from(games).where(eq(games.challengeId, challengeId));
      return row ? matchOf(row) : null;
    },

    /** The newest game a team started or played in: what its pages show. */
    async latestOf(orgId: string): Promise<Match | null> {
      const played = database.select({ id: plays.challengeId }).from(plays).where(eq(plays.orgId, orgId));
      const [row] = await database
        .select()
        .from(games)
        .where(or(eq(games.orgId, orgId), sql`${games.challengeId} in ${played}`))
        .orderBy(desc(games.createdAt))
        .limit(1);
      return row ? matchOf(row) : null;
    },

    /**
     * A person's go counts for their team: once, their first, and only while
     * the game runs. False when it did not count.
     */
    async record(match: Match, play: { orgId: string; actorId: string; right: number }, now = new Date()): Promise<boolean> {
      if (matchOver(match, now)) return false;
      const rows = await database
        .insert(plays)
        .values({ challengeId: match.challengeId, orgId: play.orgId, actorId: play.actorId, right: play.right, createdAt: now })
        .onConflictDoNothing()
        .returning({ actorId: plays.actorId });
      return rows.length > 0;
    },

    /** The asker's own go: nobody else's is ever read by itself. */
    async playOf(challengeId: string, actorId: string): Promise<{ orgId: string; right: number } | null> {
      const [row] = await database
        .select({ orgId: plays.orgId, right: plays.right })
        .from(plays)
        .where(and(eq(plays.challengeId, challengeId), eq(plays.actorId, actorId)));
      return row ?? null;
    },

    /** Every team in the game as a sum; the team that started it is there before anybody played. */
    async sides(match: Match): Promise<Side[]> {
      const [rows, [starter]] = await Promise.all([
        database
          .select({ orgId: plays.orgId, name: organisations.name, players: sql<number>`count(*)::int`, right: sql<number>`sum(${plays.right})::int` })
          .from(plays)
          .innerJoin(organisations, eq(organisations.id, plays.orgId))
          .where(eq(plays.challengeId, match.challengeId))
          .groupBy(plays.orgId, organisations.name),
        database.select({ name: organisations.name }).from(organisations).where(eq(organisations.id, match.orgId)),
      ]);
      return rows.some((r) => r.orgId === match.orgId) || !starter ? rows : [{ orgId: match.orgId, name: starter.name, players: 0, right: 0 }, ...rows];
    },
  };
}

export const teamMatches = teamMatchesOn(db);

/** What a page shows of one game to one person: the board, and their own go. */
export type MatchView = { match: Match; board: BoardRow[]; over: boolean; mine: { orgId: string; right: number } | null };

export async function matchView(store: ReturnType<typeof teamMatchesOn>, match: Match, who: { side: string | null; actorId: string | null }, now = new Date()): Promise<MatchView> {
  const [sides, mine] = await Promise.all([store.sides(match), who.actorId ? store.playOf(match.challengeId, who.actorId) : null]);
  return { match, board: matchBoard(sides, mine?.orgId ?? who.side), over: matchOver(match, now), mine };
}

/** The line over the board: who is ahead or has won, a draw, or that nobody else plays yet. Null when there is nothing to say. */
export function matchLine(view: Pick<MatchView, "board" | "over">): { kind: "ahead" | "won"; team: string } | { kind: "tie" | "alone" } | null {
  const first = leaders(view.board);
  if (first.length === 1) return { kind: view.over ? "won" : "ahead", team: first[0]!.name };
  if (first.length > 1) return { kind: "tie" };
  return view.board.length < 2 && !view.over ? { kind: "alone" } : null;
}
